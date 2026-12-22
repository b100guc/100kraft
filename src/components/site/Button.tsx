import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "solid" | "outline" | "sun";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-md px-5 py-2.5 text-center text-base font-semibold leading-tight transition-colors duration-200 active:translate-y-px disabled:opacity-60";

const variants: Record<Variant, string> = {
  solid: "bg-foreground text-background hover:bg-sun hover:text-[#14202e]",
  outline:
    "text-foreground shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-foreground hover:text-background",
  sun: "bg-sun text-[#14202e] hover:bg-white",
};

export function buttonClass(variant: Variant = "solid", className?: string) {
  return cn(base, variants[variant], className);
}

interface Props {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  onClick?: () => void;
}

export function ButtonLink({ href, children, variant = "solid", className, onClick }: Props) {
  const cls = buttonClass(variant, className);
  if (href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        className={cls}
        onClick={onClick}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={cls} onClick={onClick}>
      {children}
    </Link>
  );
}
