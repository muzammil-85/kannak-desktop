
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { parties, formatCurrency } from '@/lib/data';
import { PlusCircle, Users, Building, Phone, Mail, MessageSquare, List } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function PartiesPage() {
  const [activeTab, setActiveTab] = useState('customers');
  const customers = parties.filter((p) => p.type === 'customer');
  const suppliers = parties.filter((p) => p.type === 'supplier');

  const PartyActions = ({ party }: { party: typeof parties[0] }) => (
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
  
  const PartyTable = ({ data }: { data: typeof parties }) => (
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
          {data.map((party) => (
            <TableRow key={party.id}>
              <TableCell className="font-medium">{party.name}</TableCell>
              <TableCell>
                <div>{party.phone}</div>
                <div className="text-sm text-muted-foreground">{party.email}</div>
              </TableCell>
              <TableCell className="text-right">
                <Badge variant={party.balance > 0 ? 'outline' : 'destructive'}>
                  {formatCurrency(Math.abs(party.balance))} {party.balance > 0 ? 'Receivable' : 'Payable'}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <PartyActions party={party} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
  )

  return (
    <Tabs defaultValue="customers" value={activeTab} onValueChange={setActiveTab}>
      <div className="flex items-center justify-between mb-4">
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
        <Button asChild>
          <Link href={`/parties/add?type=${activeTab}`}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Party
          </Link>
        </Button>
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
