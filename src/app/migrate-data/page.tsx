
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, addDoc, writeBatch, getDocs, query, where } from 'firebase/firestore';
import { items, parties, invoices, purchases, expenses, payments, salesReturns, purchaseReturns } from '@/lib/sample-data';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

type MigrationStatus = 'idle' | 'running' | 'completed';
type CollectionName = 'items' | 'parties' | 'invoices' | 'purchases' | 'expenses' | 'payments' | 'salesReturns' | 'purchaseReturns';

export default function MigrateDataPage() {
    const { toast } = useToast();
    const [status, setStatus] = useState<MigrationStatus>('idle');
    const [progress, setProgress] = useState(0);
    const [logs, setLogs] = useState<{ collection: CollectionName; status: 'success' | 'error', message: string }[]>([]);

    const collectionDataMap = {
        items,
        parties,
        invoices,
        purchases,
        expenses,
        payments,
        salesReturns,
        purchaseReturns,
    };
    const totalSteps = Object.keys(collectionDataMap).length;

    const handleMigration = async () => {
        setStatus('running');
        setProgress(0);
        setLogs([]);

        for (const [index, key] of Object.keys(collectionDataMap).entries()) {
            const collectionName = key as CollectionName;
            const dataToUpload = collectionDataMap[collectionName];
            
            try {
                const collectionRef = collection(db, collectionName);

                // Check if collection has data already
                const snapshot = await getDocs(query(collectionRef));
                if (!snapshot.empty) {
                    const message = `Collection '${collectionName}' already contains data. Skipping.`;
                    setLogs(prev => [...prev, { collection: collectionName, status: 'error', message }]);
                    setProgress(((index + 1) / totalSteps) * 100);
                    continue;
                }
                
                if (dataToUpload.length === 0) {
                   const message = `Collection '${collectionName}' has no data to migrate. Skipping.`;
                   setLogs(prev => [...prev, { collection: collectionName, status: 'success', message }]);
                   setProgress(((index + 1) / totalSteps) * 100);
                   continue;
                }

                const batch = writeBatch(db);
                dataToUpload.forEach((docData) => {
                    const docRef = collection(db, collectionName);
                    // Firestore will auto-generate document IDs
                    batch.set(doc(collectionRef), docData);
                });

                await batch.commit();

                const message = `Successfully migrated ${dataToUpload.length} documents to '${collectionName}'.`;
                setLogs(prev => [...prev, { collection: collectionName, status: 'success', message }]);

            } catch (error) {
                const message = `Failed to migrate data for '${collectionName}'. Error: ${error instanceof Error ? error.message : String(error)}`;
                setLogs(prev => [...prev, { collection: collectionName, status: 'error', message }]);
                toast({
                    variant: 'destructive',
                    title: 'Migration Error',
                    description: message,
                });
            }
            setProgress(((index + 1) / totalSteps) * 100);
        }

        setStatus('completed');
        toast({
            title: 'Data Migration Complete',
            description: 'Check the logs on this page for details.',
        });
    };
    
    const doc = (ref: any) => ref; // Dummy function for batch.set

    return (
        <Card className="max-w-3xl mx-auto">
            <CardHeader>
                <CardTitle>Data Migration</CardTitle>
                <CardDescription>
                    Populate your Firestore database with initial sample data. This is a one-time operation. Do not run this if you have already added your own data.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <Button onClick={handleMigration} disabled={status === 'running'}>
                    {status === 'running' ? 'Migrating...' : 'Start Data Migration'}
                </Button>

                {status !== 'idle' && (
                    <div className="space-y-4">
                        <Progress value={progress} />
                        <div className="p-4 bg-muted rounded-lg max-h-80 overflow-y-auto">
                            <h4 className="font-semibold mb-2">Migration Logs:</h4>
                            <div className="space-y-2 text-sm font-mono">
                                {logs.map((log, i) => (
                                    <div key={i} className="flex items-start gap-2">
                                        {log.status === 'success' ? (
                                            <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
                                        )}
                                        <p className={log.status === 'error' ? 'text-red-500' : ''}>{log.message}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

