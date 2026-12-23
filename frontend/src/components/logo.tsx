import logo from "@/assets/logo.svg";
import { cn } from "@/lib/utils";

/** 134×32 px por padrão; a barra superior usa 24 px de altura. */
export function Logo({ className }: { className?: string }) {
  return <img src={logo} alt="Financy" className={cn("h-8 w-auto", className)} />;
}
