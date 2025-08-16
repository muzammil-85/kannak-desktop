
"use client";

import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  text?: string;
  className?: string;
}

export function LoadingSpinner({ text = 'Loading...', className }: LoadingSpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center h-64 text-center ${className}`}>
      <Loader2 className="w-12 h-12 text-primary animate-spin" />
      <p className="mt-4 text-lg font-medium text-muted-foreground">{text}</p>
    </div>
  );
}
