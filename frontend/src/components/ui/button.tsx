import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-base focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    // No Figma o padding inclui a borda de 1 px, por isso 15 e 11 em vez de 16 e 12.
    variants: {
      variant: {
        solid: "border-transparent bg-brand-base text-white hover:bg-brand-dark [&_svg]:text-gray-100",
        outline: "border-gray-300 bg-white text-gray-700 hover:bg-gray-200",
        danger: "border-gray-300 bg-white text-danger hover:bg-gray-200",
        pagination:
          "border-gray-300 bg-white text-gray-700 hover:bg-gray-200 aria-[current=page]:border-brand-base aria-[current=page]:bg-brand-base aria-[current=page]:text-white",
      },
      size: {
        md: "h-12 px-[15px] text-base [&_svg]:size-[18px]",
        sm: "h-9 px-[11px] text-sm/5 [&_svg]:size-4",
        icon: "size-8 text-sm/5 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "solid", size: "md" },
  },
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, type = "button", ...props }: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) return <Slot.Root className={classes} {...props} />;
  return <button type={type} className={classes} {...props} />;
}
