"use client";

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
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
            <CardTitle>Language</CardTitle>
            <CardDescription>
              Choose your preferred language for the application interface.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup defaultValue="english" className="grid grid-cols-2 gap-4">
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
