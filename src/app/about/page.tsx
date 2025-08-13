
"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const teamMembers = [
  {
    name: 'Anu Mohan',
    role: 'Founder & CEO',
    avatar: 'https://placehold.co/100x100.png',
    aiHint: 'person portrait',
  },
  {
    name: 'Rajesh Kumar',
    role: 'Lead Developer',
    avatar: 'https://placehold.co/100x100.png',
    aiHint: 'person portrait',
  },
  {
    name: 'Priya Sharma',
    role: 'UI/UX Designer',
    avatar: 'https://placehold.co/100x100.png',
    aiHint: 'person portrait',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-8">
      <div className="grid gap-2 text-center">
        <h1 className="text-3xl font-bold font-headline">About KanakAI</h1>
        <p className="text-muted-foreground">
          Simplifying business management for everyone.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Our Mission</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-muted-foreground">
          <p>
            At KanakAI, our mission is to empower small and medium-sized businesses with intuitive, powerful, and affordable tools to manage their finances and inventory. We believe that by simplifying complex processes, we can help entrepreneurs focus on what they do best: growing their business.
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
            The passionate individuals behind KanakAI.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-8">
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
