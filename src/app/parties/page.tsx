
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency } from '@/lib/data';
import { PlusCircle, Users, Building, Phone, Mail, MessageSquare, List, Search } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import type { Party } from '@/types';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';


export default function PartiesPage() {
  const [activeTab, setActiveTab] = useState('customers');
  const [searchQuery, setSearchQuery] = useState('');
  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        try {
            const res = await fetch('/api/v1/parties');
            if (!res.ok) throw new Error('Failed to fetch parties');
            const data = await res.json();
            setParties(data.data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, []);
  

  const filteredParties = useMemo(() => {
    if (!parties) return [];
    return parties.filter(party => 
        party.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (party.phone && party.phone.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (party.email && party.email.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [searchQuery, parties]);

  const customers = filteredParties.filter((p) => p.type === 'customer');
  const suppliers = filteredParties.filter((p) => p.type === 'supplier');

  const PartyActions = ({ party }: { party: Party }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href={`/parties/${party.id}`}>
            <List className="mr-2 h-4 w-4" /> View Transactions
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
            <a href={`tel:${party.phone}`}>
                <Phone className="mr-2 h-4 w-4" /> Call
            </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
            <a href={`mailto:${party.email}`}>
                <Mail className="mr-2 h-4 w-4" /> Email
            </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
            <a href={`https://wa.me/${party.phone}`} target="_blank" rel="noopener noreferrer">
                <MessageSquare className="mr-2 h-4 w-4" /> WhatsApp
            </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  
  const PartyTable = ({ data }: { data: Party[] }) => (
    <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead className="text-right">Balance</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? data.map((party) => (
            <TableRow key={`${party.id}-${party.name}`}>
              <TableCell className="font-medium">{party.name}</TableCell>
              <TableCell>
                <div>{party.phone}</div>
                <div className="text-sm text-muted-foreground">{party.email}</div>
              </TableCell>
              <TableCell className="text-right">
                <Badge variant={party.balance >= 0 ? 'outline' : 'destructive'}>
                  {formatCurrency(Math.abs(party.balance))} {party.balance >= 0 ? 'Receivable' : 'Payable'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <PartyActions party={party} />
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
                <TableCell colSpan={4}>
                    <EmptyState message="No parties found." />
                </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
  )

  if (loading) {
    return <LoadingSpinner text="Loading parties..." />;
  }

  return (
    <Tabs defaultValue="customers" value={activeTab} onValueChange={setActiveTab}>
      <div className="flex flex-col md:flex-row items-center justify-between mb-4 gap-4">
        <TabsList>
          <TabsTrigger value="customers">
            <Users className="mr-2 h-4 w-4" />
            Customers
          </TabsTrigger>
          <TabsTrigger value="suppliers">
            <Building className="mr-2 h-4 w-4" />
            Suppliers
          </TabsTrigger>
        </TabsList>
        <div className="w-full md:w-auto flex items-center gap-2">
            <div className="relative w-full md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search parties..."
                    className="pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
            <Button asChild>
            <Link href={`/parties/add?type=${activeTab}`}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Party
            </Link>
            </Button>
        </div>
      </div>
      <TabsContent value="customers">
        <Card>
          <CardHeader>
            <CardTitle>Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <PartyTable data={customers} />
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="suppliers">
        <Card>
          <CardHeader>
            <CardTitle>Suppliers</CardTitle>
          </CardHeader>
          <CardContent>
            <PartyTable data={suppliers} />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
