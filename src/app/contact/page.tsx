
"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Phone, Mail, MapPin, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ContactPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    toast({
      title: 'Message Sent!',
      description: 'Thanks for reaching out. We will get back to you shortly.',
    });
    // In a real app, you would handle form submission here.
    const form = e.target as HTMLFormElement;
    form.reset();
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <div className="grid gap-2 text-left">
          <h1 className="text-3xl font-bold font-headline">Contact Us</h1>
          <p className="text-muted-foreground">
            We'd love to hear from you.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
          <Card>
              <CardHeader>
                  <CardTitle>Get in Touch</CardTitle>
                  <CardDescription>
                      Our team is here to help. Contact us by phone, email, or visit our office.
                  </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  <div className="flex items-start gap-4">
                      <MapPin className="h-6 w-6 text-primary mt-1" />
                      <div>
                          <p className="font-semibold">Our Office</p>
                          <p className="text-muted-foreground">123 Business Avenue, Calicut, Kerala</p>
                      </div>
                  </div>
                  <div className="flex items-start gap-4">
                      <Phone className="h-6 w-6 text-primary mt-1" />
                      <div>
                          <p className="font-semibold">Phone</p>
                          <p className="text-muted-foreground">+91 987 654 3210</p>
                      </div>
                  </div>
                  <div className="flex items-start gap-4">
                      <Mail className="h-6 w-6 text-primary mt-1" />
                      <div>
                          <p className="font-semibold">Email</p>
                          <p className="text-muted-foreground">contactkannakteam@gmail.com</p>
                      </div>
                  </div>
              </CardContent>
          </Card>

          <Card>
              <CardHeader>
                  <CardTitle>Send us a Message</CardTitle>
                  <CardDescription>
                      Fill out the form below and we will get back to you as soon as possible.
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  <form className="space-y-4" onSubmit={handleSubmit}>
                    <div className="grid gap-2">
                      <Label htmlFor="name">Name</Label>
                      <Input id="name" placeholder="Your Name" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" placeholder="your@email.com" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="message">Message</Label>
                      <Textarea id="message" placeholder="Your message..." required />
                    </div>
                    <Button type="submit" className="w-full">Send Message</Button>
                  </form>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}
