import type { ComponentProps } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("inline-flex items-center gap-1 text-sm/5 font-medium text-brand-base underline-offset-4 hover:underline", className)}
      {...props}
    />
  );
}
