export { cn } from "cn"

// A filter or switch that is on. Solid gold is kept for the action to take next,
// so a chosen option is tinted rather than filled.
export const chipOn = 'bg-primary/15 text-primary ring-1 ring-inset ring-primary/50';
export const chipOff = 'bg-secondary text-muted-foreground hover:text-foreground';

// A filter: one bar of options, of which one is on. Kept apart in look from
// the big lane buttons, which say who I am rather than what to show.
export const segBar = 'flex w-full gap-0.5 rounded-full bg-secondary/60 p-0.5 sm:inline-flex sm:w-auto';
export const segItem = 'min-h-9 flex-1 rounded-full px-1 font-display text-xs uppercase tracking-wide sm:flex-none sm:px-3';
export const segOn = 'bg-primary/15 text-primary';
export const segOff = 'text-muted-foreground hover:bg-secondary hover:text-foreground';

// A hero to tap: a soft solid chip. A dashed outline reads as an empty slot.
export const heroChip = 'bg-secondary/60 ring-1 ring-inset ring-white/5 hover:bg-secondary';

// A raised card: lighter than the page, lit faintly from the top, with a
// small shadow under it instead of a border around it.
export const surface =
  'rounded-card bg-card/80 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05),0_1px_3px_0_rgb(0_0_0/0.35)]';
