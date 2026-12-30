'use client';

import { CircleCheck, Info, Loader2, OctagonX, TriangleAlert } from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

// Toasts in the app's own look, as in MariSolat: the same frosted glass as the
// sheets, no coloured backgrounds, and the icon alone carries the meaning.
// Top centre, so it never sits on the bottom bar or a thumb.
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      position="top-center"
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4 text-primary" />,
        info: <Info className="size-4 text-muted-foreground" />,
        warning: <TriangleAlert className="size-4 text-primary" />,
        error: <OctagonX className="size-4 text-destructive" />,
        loading: <Loader2 className="size-4 animate-spin text-muted-foreground" />,
      }}
      toastOptions={{
        classNames: {
          toast: 'toast-glass',
          title: 'font-semibold',
          description: 'text-muted-foreground',
          actionButton: 'rounded-full! bg-primary! px-3! text-xs! font-semibold! text-primary-foreground!',
        },
      }}
      style={
        {
          '--normal-bg': 'rgb(from var(--popover) r g b / 0.94)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--glass-edge)',
          '--border-radius': '22px',
        } as React.CSSProperties
      }
      {...props}
    />
  );
}
