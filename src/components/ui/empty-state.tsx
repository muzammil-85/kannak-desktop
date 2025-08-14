
"use client";

import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-center">
      <div className="p-5 bg-muted rounded-full border-4 border-background shadow-inner">
        <Inbox className="w-12 h-12 text-muted-foreground" />
      </div>
      <p className="mt-4 text-lg font-medium text-muted-foreground">{message}</p>
    </div>
  );
}
