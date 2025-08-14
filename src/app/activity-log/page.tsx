
"use client";

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { activityLogs } from '@/lib/data';
import { FileText, Search } from 'lucide-react';
import type { ActivityLog } from '@/types';
import type { DateRange } from 'react-day-picker';
import { parse, isWithinInterval, startOfDay } from 'date-fns';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export default function ActivityLogPage() {
  const [logs, setLogs] = useState<ActivityLog[]>(activityLogs);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [userFilter, setUserFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('');

  const users = useMemo(() => ['all', ...Array.from(new Set(logs.map(log => log.user)))], [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // Date filter
      if (dateRange?.from) {
        const logDate = parse(log.date, 'dd/MM/yyyy', new Date());
        const toDate = dateRange.to || dateRange.from;
        if (!isWithinInterval(logDate, { start: startOfDay(dateRange.from), end: startOfDay(toDate) })) {
          return false;
        }
      }

      // User filter
      if (userFilter !== 'all' && log.user !== userFilter) {
        return false;
      }

      // Action filter
      if (actionFilter && !log.action.toLowerCase().includes(actionFilter.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [logs, dateRange, userFilter, actionFilter]);

  const clearFilters = () => {
    setDateRange(undefined);
    setUserFilter('all');
    setActionFilter('');
  };
  
  const hasActiveFilters = dateRange || userFilter !== 'all' || actionFilter;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
            <FileText className="h-6 w-6" />
            <CardTitle>Activity Log</CardTitle>
        </div>
        <CardDescription>
          A record of all activities performed by users in the system.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-4 border rounded-lg bg-muted/50">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="grid gap-2">
                    <Label>Filter by Date</Label>
                    <DateRangePicker date={dateRange} setDate={setDateRange} className="w-full" />
                </div>
                <div className="grid gap-2">
                    <Label>Filter by User</Label>
                    <Select value={userFilter} onValueChange={setUserFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Users" />
                        </SelectTrigger>
                        <SelectContent>
                            {users.map(user => (
                                <SelectItem key={user} value={user} className="capitalize">{user}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid gap-2">
                    <Label>Filter by Action</Label>
                    <div className="relative">
                       <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="e.g. Created Invoice"
                            className="pl-8"
                            value={actionFilter}
                            onChange={(e) => setActionFilter(e.target.value)}
                        />
                    </div>
                </div>
                {hasActiveFilters &&
                    <div className="flex items-end">
                        <Button variant="outline" onClick={clearFilters}>Clear</Button>
                    </div>
                }
            </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length > 0 ? filteredLogs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{log.date}</TableCell>
                <TableCell>
                  <Badge variant={log.user === 'admin' ? 'default' : 'secondary'}>
                    {log.user}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{log.action}</TableCell>
                <TableCell>{log.details}</TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={4}>
                  <EmptyState message="No activity logs found for the selected filters." />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
