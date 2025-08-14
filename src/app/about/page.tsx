
"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const teamMembers = [
  {
    name: 'Muhammed Muzammil K',
    role: 'Founder, Developer & CEO',
    avatar: 'https://placehold.co/100x100.png',
    aiHint: 'person portrait',
  },
];

export default function AboutPage() {
  const router = useRouter();
  
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div className="grid gap-2 text-left">
          <h1 className="text-3xl font-bold font-headline">About Kanak</h1>
          <p className="text-muted-foreground">
            Simplifying business management for everyone.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Our Mission</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-muted-foreground">
          <p>
            At Kanak, our mission is to empower small and medium-sized businesses with intuitive, powerful, and affordable tools to manage their finances and inventory. We believe that by simplifying complex processes, we can help entrepreneurs focus on what they do best: growing their business.
          </p>
          <p>
            We are committed to building a platform that is not only functional but also a joy to use. By leveraging the latest technology and maintaining a user-centric approach, we aim to be the go-to solution for business management in India and beyond.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Meet the Team</CardTitle>
          <CardDescription>
            The passionate individual behind Kanak.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          {teamMembers.map((member) => (
            <div key={member.name} className="flex flex-col items-center text-center gap-2">
              <Avatar className="h-24 w-24">
                <AvatarImage src={member.avatar} data-ai-hint={member.aiHint} />
                <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="font-semibold">{member.name}</p>
                <p className="text-sm text-muted-foreground">{member.role}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
