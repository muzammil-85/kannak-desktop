import * as React from 'react';
import { Calculator } from 'lucide-react';
import { cn } from '@/lib/utils';

export function KanakLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 font-headline text-2xl font-bold tracking-tight text-sidebar-foreground", className)}>
      <Calculator className="h-7 w-7" />
      <span>KANAK</span>
    </div>
  );
}
