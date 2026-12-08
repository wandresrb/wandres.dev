import { cva, type VariantProps } from "class-variance-authority";

export const pillVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-heading font-semibold whitespace-nowrap transition-[filter,background-color] focus-ring",
  {
    variants: {
      tone: {
        gold: "bg-gold text-gold-foreground hover:brightness-95",
        outline: "border border-foreground hover:bg-muted",
        ink: "bg-primary text-primary-foreground hover:bg-primary/85",
        glass: "pill-glass",
        "glass-secondary": "pill-glass-secondary",
      },
      size: {
        default: "min-h-13 px-6.5 text-base",
        sm: "min-h-11 px-4.5 text-sm",
        header:
          "relative min-h-9 px-4 text-sm after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']",
      },
    },
    defaultVariants: {
      tone: "ink",
      size: "default",
    },
  },
);

export type PillVariantsProps = VariantProps<typeof pillVariants>;
