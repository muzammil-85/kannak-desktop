
"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { ChevronRight, PlusCircle, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/context/auth-context';
import { useLanguage } from '@/context/language-context';
import { Switch } from '@/components/ui/switch';
import { useSettings } from '@/context/settings-context';

// Mock user data for display purposes
const mockUsers = [
  { id: '1', username: 'admin', role: 'Admin', password: 'admin' },
  { id: '2', username: 'employee1', role: 'Employee', password: 'employee1' },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const [visiblePasswords, setVisiblePasswords] = React.useState<Set<string>>(new Set());
  const { user } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { isTaxEnabled, setIsTaxEnabled } = useSettings();

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords(prev => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd have logic to change the password.
    toast({
      title: 'Password Changed',
      description: 'Your password has been updated successfully.',
    });
  };
  
  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd add the user to your database.
    toast({
      title: 'User Added',
      description: 'The new employee account has been created.',
    });
  }

  const infoLinks = [
    { label: 'About Us', href: '/about' },
    { label: 'Privacy & Policy', href: '/privacy' },
    { label: 'Contact Us', href: '/contact' },
  ];

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <div className="grid gap-2">
        <h1 className="text-3xl font-bold font-headline">Settings</h1>
        <p className="text-muted-foreground">
          Manage your application settings and preferences.
        </p>
      </div>
      <div className="grid gap-6">

        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>
              Manage your password and user accounts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
              <div>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <h3 className="font-medium">Change Password</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <Input id="current-password" type="password" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input id="new-password" type="password" required />
                    </div>
                     <div className="grid gap-2">
                      <Label htmlFor="confirm-password">Confirm Password</Label>
                      <Input id="confirm-password" type="password" required />
                    </div>
                  </div>
                  <Button type="submit" variant="outline">Update Password</Button>
                </form>
              </div>
              {user?.username === 'admin' && (
                <>
                    <Separator />
                    <div>
                        <h3 className="font-medium mb-4">Manage Users</h3>
                        <Card className="bg-muted/50">
                        <CardHeader>
                            <CardTitle className="text-base">Add New User</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleAddUser} className="flex flex-col md:flex-row gap-4 items-end">
                            <div className="grid gap-2 flex-1 w-full">
                                <Label htmlFor="new-username">Username</Label>
                                <Input id="new-username" required />
                                </div>
                                <div className="grid gap-2 flex-1 w-full">
                                <Label htmlFor="new-user-password">Password</Label>
                                <Input id="new-user-password" type="password" required />
                                </div>
                                <Button type="submit">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add User
                                </Button>
                            </form>
                        </CardContent>
                        </Card>

                        <div className="mt-4 rounded-md border">
                        <Table>
                            <TableHeader>
                            <TableRow>
                                <TableHead>Username</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Password</TableHead>
                            </TableRow>
                            </TableHeader>
                            <TableBody>
                            {mockUsers.map((user) => (
                                <TableRow key={user.id}>
                                <TableCell className="font-medium">{user.username}</TableCell>
                                <TableCell>{user.role}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                    <span>{visiblePasswords.has(user.id) ? user.password : '••••••••'}</span>
                                    <Button variant="ghost" size="icon" className="h-auto w-auto p-1" onClick={() => togglePasswordVisibility(user.id)}>
                                        {visiblePasswords.has(user.id) ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                    </div>
                                </TableCell>
                                </TableRow>
                            ))}
                            </TableBody>
                        </Table>
                        </div>
                        <CardDescription className="mt-2 text-xs text-destructive">
                            Note: Displaying passwords is a security risk. This is for demonstration purposes only.
                        </CardDescription>
                    </div>
                </>
              )}
          </CardContent>
        </Card>
        
        {user?.username === 'admin' && (
          <Card>
            <CardHeader>
              <CardTitle>Tax &amp; GST</CardTitle>
              <CardDescription>
                Manage tax settings for the application.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="tax-switch" className="text-base">
                    Enable Tax Calculation
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Enable or disable SGST, CGST, and IGST fields across the app.
                  </p>
                </div>
                <Switch
                  id="tax-switch"
                  checked={isTaxEnabled}
                  onCheckedChange={setIsTaxEnabled}
                />
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Language</CardTitle>
            <CardDescription>
              Choose your preferred language for the application interface.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup 
                value={language}
                onValueChange={(value) => setLanguage(value as 'english' | 'malayalam')}
                className="grid grid-cols-2 gap-4"
            >
              <div>
                <RadioGroupItem value="english" id="english" className="peer sr-only" />
                <Label
                  htmlFor="english"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  English
                </Label>
              </div>
              <div>
                <RadioGroupItem value="malayalam" id="malayalam" className="peer sr-only" />
                <Label
                  htmlFor="malayalam"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                >
                  മലയാളം
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Information</CardTitle>
            <CardDescription>
              Find more information about our company and policies.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {infoLinks.map((link, index) => (
              <React.Fragment key={link.href}>
                <Link href={link.href} className="flex items-center justify-between p-2 -mx-2 rounded-lg hover:bg-accent">
                    <span className="font-medium">{link.label}</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </Link>
                {index < infoLinks.length - 1 && <Separator />}
              </React.Fragment>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
