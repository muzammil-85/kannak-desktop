import * as React from 'react';
import { Calculator } from 'lucide-react';

export function KanakLogo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 font-headline text-2xl font-bold tracking-tight text-white ${className}`}>
      <Calculator className="h-7 w-7" />
      <span>KANAK</span>
    </div>
  );
}
