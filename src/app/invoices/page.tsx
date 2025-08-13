"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { invoices, formatCurrency } from '@/lib/data';
import { PlusCircle, Mic } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { createInvoiceFromVoice } from '@/ai/flows/voice-invoice-creation';

function VoiceInvoiceDialog() {
  const [open, setOpen] = useState(false);
  const [voiceInput, setVoiceInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [invoicePreview, setInvoicePreview] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!voiceInput.trim()) {
      toast({ variant: 'destructive', title: 'Input required', description: 'Please provide invoice details.' });
      return;
    }
    setIsGenerating(true);
    setInvoicePreview(null);
    try {
      const result = await createInvoiceFromVoice({ voiceInput });
      setInvoicePreview(result.invoiceDetails);
    } catch (error) {
      console.error('Failed to create invoice from voice:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to generate invoice preview. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirm = () => {
    toast({ title: 'Invoice Created', description: 'The new invoice has been saved successfully.' });
    setOpen(false);
    setVoiceInput('');
    setInvoicePreview(null);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Invoice
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>Create Invoice with Voice</DialogTitle>
          <DialogDescription>
            Describe the invoice you want to create. Include customer, items, quantities, and prices.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Textarea
            placeholder="e.g., 'Invoice for ABC Constructions, 10 bags of cement at 450 each and 5 kg of steel at 65 each...'"
            value={voiceInput}
            onChange={(e) => setVoiceInput(e.target.value)}
            rows={5}
          />
          <Button onClick={handleGenerate} disabled={isGenerating}>
            <Mic className="mr-2 h-4 w-4" />
            {isGenerating ? 'Generating Preview...' : 'Generate Preview'}
          </Button>
          {invoicePreview && (
            <Card>
              <CardHeader>
                <CardTitle>Invoice Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="whitespace-pre-wrap font-body text-sm">{invoicePreview}</pre>
              </CardContent>
            </Card>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={!invoicePreview}>
            Confirm & Save Invoice
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function InvoicesPage() {
  const getStatusVariant = (status: 'Paid' | 'Unpaid' | 'Partial') => {
    switch (status) {
      case 'Paid': return 'default';
      case 'Unpaid': return 'destructive';
      case 'Partial': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Sales Invoices</CardTitle>
        <VoiceInvoiceDialog />
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                <TableCell>{invoice.customerName}</TableCell>
                <TableCell>{invoice.date}</TableCell>
                <TableCell className="text-right">{formatCurrency(invoice.amount)}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={getStatusVariant(invoice.status)}>{invoice.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
