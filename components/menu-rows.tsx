'use client';

import { useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Coffee, ExternalLink, Gift, MessageSquare } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { useT } from '@/components/lang';
import { cn } from '@/lib/utils';

export const FEEDBACK_URL = 'https://insigh.to/b/draftsensei';
export const COFFEE_URL = 'https://buymeacoffee.com/mustafasyahmi';

// One row of the account sheet and the More page: a tinted icon chip, the
// label, then a chevron (DESIGN.md section 11). A link, an outside link or a
// button, whichever the row is.
export function MenuRow({
  icon,
  tint,
  label,
  hint,
  href,
  external,
  onClick,
  end,
}: {
  icon: ReactNode;
  // The chip's colours, from the tokens.
  tint: string;
  label: string;
  hint?: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  // In place of the chevron.
  end?: ReactNode;
}) {
  const body = (
    <>
      <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-[18px]', tint)}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold">{label}</span>
        {hint && <span className="block text-sm text-muted-foreground">{hint}</span>}
      </span>
      {end ??
        (external ? (
          <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
        ))}
    </>
  );
  const row = 'flex min-h-11 w-full items-center gap-3 rounded-field p-2 text-start hover:bg-muted';
  if (href && external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={row}>
        {body}
      </a>
    );
  if (href)
    return (
      <Link href={href} onClick={onClick} className={row}>
        {body}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={row}>
        {body}
      </button>
    );
  return <div className={row}>{body}</div>;
}

// A group of rows in one soft block.
export function MenuGroup({ children }: { children: ReactNode }) {
  return <ul className="space-y-0.5 rounded-card bg-muted/50 p-1.5 [&>li]:list-none">{children}</ul>;
}

// What's new, feedback and the coffee, the same on the sheet and on More.
export function SupportRows({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT();
  const [coffee, setCoffee] = useState(false);
  const [feedback, setFeedback] = useState(false);
  return (
    <>
      <li>
        <MenuRow
          icon={<Gift />}
          tint="bg-primary/15 text-primary"
          label={t.whatsNew}
          href="/whats-new"
          onClick={onNavigate}
        />
      </li>
      <li>
        <MenuRow
          icon={<MessageSquare />}
          tint="bg-ally/15 text-ally"
          label={t.giveFeedback}
          onClick={() => setFeedback(true)}
        />
        <FeedbackDialog open={feedback} onOpenChange={setFeedback} />
      </li>
      <li>
        <MenuRow
          icon={<Coffee />}
          tint="bg-enemy/15 text-enemy"
          label={t.buyCoffee}
          onClick={() => setCoffee(true)}
        />
        <CoffeeDialog open={coffee} onOpenChange={setCoffee} />
      </li>
    </>
  );
}

// A dialog first, as in MariSolat and KiraPoket, so players know where they
// are going before a new tab opens.
export function FeedbackDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useT();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t.giveFeedback}</DialogTitle>
          <DialogDescription>{t.feedbackBody}</DialogDescription>
        </DialogHeader>
        {/* Two full-width buttons, stacked, as in iOS and Android apps. */}
        <div className="flex flex-col gap-2">
          <a
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onOpenChange(false)}
            className={cn(buttonVariants(), 'h-11 w-full rounded-full')}
          >
            {t.feedbackOpen}
            <ExternalLink />
          </a>
          <Button variant="outline" className="h-11 w-full rounded-full" onClick={() => onOpenChange(false)}>
            {t.cancel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// The QR codes have to be seen, so the coffee is a dialog rather than a link.
export function CoffeeDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useT();
  const [shown, setShown] = useState(0);
  // DuitNow first: most players are in Malaysia. The same layout as MariSolat's.
  const codes = [
    {
      label: 'DuitNow QR',
      src: '/duitnow-qr.png',
      caption: <span className="text-sm text-muted-foreground">{t.coffeeAnyBank}</span>,
    },
    {
      label: 'Buy Me a Coffee',
      src: '/buymeacoffee-qr.png',
      caption: (
        <a
          href={COFFEE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm text-primary hover:opacity-80"
        >
          {t.coffeeOpenLink}
          <ExternalLink className="size-3.5" />
        </a>
      ),
    },
  ];
  const code = (c: (typeof codes)[number], className?: string) => (
    <div key={c.label} className={cn('text-center', className)}>
      <p className="text-sm font-semibold text-muted-foreground">{c.label}</p>
      <div className="relative mx-auto mt-2 aspect-square w-full overflow-hidden rounded-field bg-white">
        <Image src={c.src} alt={t.coffeeQrAlt(c.label)} fill sizes="(min-width: 640px) 18rem, 17rem" className="object-contain p-2" draggable={false} />
      </div>
      <div className="mt-1 flex min-h-11 items-center justify-center">{c.caption}</div>
    </div>
  );
  const active = codes[shown];
  const step = 'grid size-11 place-items-center rounded-full bg-muted hover:bg-accent disabled:opacity-30 sm:size-9';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t.buyCoffee}</DialogTitle>
          <DialogDescription>{t.coffeeBody}</DialogDescription>
        </DialogHeader>

        {/* Phones: one code at a time, big enough for another phone to scan
            without the dialog growing past the screen. */}
        <div className="flex flex-col items-center gap-3 sm:hidden">
          {code(active, 'w-full max-w-[17rem]')}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShown((i) => Math.max(0, i - 1))}
              disabled={shown === 0}
              aria-label={t.coffeePrev}
              className={step}
            >
              <ChevronLeft className="size-4 rtl:rotate-180" />
            </button>
            {codes.map((c, i) => (
              <button
                key={c.label}
                type="button"
                onClick={() => setShown(i)}
                aria-label={t.coffeeShow(c.label)}
                aria-current={i === shown}
                className="grid size-11 place-items-center"
              >
                {/* The dot stays small; the tap area around it does not. */}
                <span
                  aria-hidden="true"
                  className={cn('size-2 rounded-full', i === shown ? 'bg-primary' : 'bg-muted-foreground/40')}
                />
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShown((i) => Math.min(codes.length - 1, i + 1))}
              disabled={shown === codes.length - 1}
              aria-label={t.coffeeNext}
              className={step}
            >
              <ChevronRight className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {/* Wide screens: both fit side by side, so neither hides behind a tap. */}
        <div className="hidden gap-8 sm:grid sm:grid-cols-2">{codes.map((c) => code(c))}</div>
      </DialogContent>
    </Dialog>
  );
}
