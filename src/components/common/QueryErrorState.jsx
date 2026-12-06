'use client';

import { AlertCircle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function QueryErrorState({ message, onRetry, className = '' }) {
  return (
    <div className={`flex flex-col items-center gap-3 rounded-lg border py-16 text-center ${className}`}>
      <AlertCircle className="h-6 w-6 text-destructive" />
      <div>
        <p className="text-sm font-medium">Couldn&apos;t load this</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{message || 'Something went wrong. Please try again.'}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" className="gap-2" onClick={onRetry}>
          <RotateCw className="h-3.5 w-3.5" /> Retry
        </Button>
      )}
    </div>
  );
}
