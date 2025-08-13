'use client';

import * as React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Bell,
  CircleUser,
  LogOut,
  Mic,
  Settings,
} from 'lucide-react';

import {
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { notifications, formatDate } from '@/lib/data';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { generateReportFromVoiceCommand } from '@/ai/flows/voice-powered-reports';
import { useToast } from '@/hooks/use-toast';

const getPageTitle = (pathname: string) => {
    if (pathname === '/') return 'Dashboard';
    const title = pathname.split('/')[1];
    return title.charAt(0).toUpperCase() + title.slice(1);
}

export function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const [isVoiceReportModalOpen, setIsVoiceReportModalOpen] = React.useState(false);
  const [voiceCommand, setVoiceCommand] = React.useState('');
  const [isGenerating, setIsGenerating] = React.useState(false);

  const unreadNotifications = notifications.filter(n => !n.read).length;

  const handleGenerateReport = async () => {
    if (!voiceCommand) return;
    setIsGenerating(true);
    try {
      const result = await generateReportFromVoiceCommand({ voiceCommand });
      if (result && result.reportType) {
        const query = new URLSearchParams({
          type: result.reportType,
          range: result.dateRange || '',
        }).toString();
        router.push(`/reports?${query}`);
        setIsVoiceReportModalOpen(false);
        setVoiceCommand('');
      } else {
        toast({
          variant: "destructive",
          title: "Could not generate report",
          description: "Sorry, I couldn't understand the report you asked for. Please try again.",
        })
      }
    } catch (error) {
       toast({
          variant: "destructive",
          title: "Error",
          description: "An error occurred while generating the report.",
        })
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <header className="flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6 sticky top-0 z-30">
      <SidebarTrigger className="md:hidden" />
      <div className="flex-1">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">{getPageTitle(pathname)}</h1>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setIsVoiceReportModalOpen(true)}>
          <Mic className="h-5 w-5" />
          <span className="sr-only">Use Voice Command</span>
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 justify-center p-0">{unreadNotifications}</Badge>}
              <span className="sr-only">Toggle notifications</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80">
            <div className="p-4">
              <h4 className="font-medium font-headline">Notifications</h4>
            </div>
            <div className="grid gap-2 p-2">
              {notifications.map(n => (
                <div key={n.id} className="grid grid-cols-[25px_1fr] items-start pb-4 last:pb-0">
                  <span className="flex h-2 w-2 translate-y-1 rounded-full bg-primary" />
                  <div className="grid gap-1">
                    <p className="text-sm">{n.message}</p>
                    <p className="text-sm text-muted-foreground">{formatDate(n.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar>
                <AvatarImage src="https://placehold.co/40x40.png" data-ai-hint="person avatar" />
                <AvatarFallback>KA</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push('/settings')}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={isVoiceReportModalOpen} onOpenChange={setIsVoiceReportModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Report from Voice</DialogTitle>
            <DialogDescription>
              Describe the report you want to generate. For example, "Show me last week's sales."
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="e.g., What were my expenses this month?"
            value={voiceCommand}
            onChange={(e) => setVoiceCommand(e.target.value)}
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsVoiceReportModalOpen(false)}>Cancel</Button>
            <Button onClick={handleGenerateReport} disabled={isGenerating}>
              {isGenerating ? 'Generating...' : 'Generate Report'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
