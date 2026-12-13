import Link from "next/link";
import React from "react";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type CardVariant = "default" | "summary" | "list" | "input" | "sensitive";
type CardPadding = "none" | "compact" | "default" | "spacious";

export function Card({
  children,
  className = "",
  variant = "default",
  padding = "default",
}: {
  children: ReactNode;
  className?: string;
  variant?: CardVariant;
  padding?: CardPadding;
}) {
  const variants: Record<CardVariant, string> = {
    default: "border-divider bg-surface shadow-sm",
    summary: "border-warm-border bg-surface shadow-sm",
    list: "border-divider bg-surface shadow-sm",
    input: "border-warm-border bg-surface shadow-sm",
    sensitive: "border-warm-border bg-warm",
  };
  const paddings: Record<CardPadding, string> = {
    none: "",
    compact: "p-4",
    default: "p-4",
    spacious: "p-4 sm:p-8",
  };
  return <section className={`rounded-2xl border ${variants[variant]} ${paddings[padding]} ${className}`}>{children}</section>;
}

export function Badge({
  children,
  tone = "neutral",
  marker,
  srLabel,
}: {
  children: ReactNode;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  marker?: string;
  srLabel?: string;
}) {
  const style = tone === "primary" ? "bg-accent/10 text-accent" : "bg-canvas text-muted";
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-2 py-2 text-xs font-medium ${style}`}>
      {marker && <span aria-hidden="true">{marker}</span>}
      {srLabel && <span className="sr-only">{srLabel}: </span>}
      <span>{children}</span>
    </span>
  );
}

const buttonVariants = {
  primary: "bg-accent text-surface hover:bg-accent/90",
  secondary: "border border-divider bg-surface text-muted hover:border-accent/35 hover:bg-accent/10 hover:text-accent",
  ghost: "text-muted hover:bg-canvas",
};

export function Button({
  className = "",
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  return <button className={`focus-ring min-h-11 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${buttonVariants[variant]} ${className}`} {...props} />;
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  return <Link href={href} className={`focus-ring inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${buttonVariants[variant]} ${className}`}>{children}</Link>;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...inputProps } = props;
  return <input className={`focus-ring min-h-11 w-full rounded-xl border border-divider bg-surface px-4 py-2 text-base placeholder:text-muted ${className}`} {...inputProps} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  const { className = "", ...selectProps } = props;
  return <select className={`focus-ring min-h-11 w-full rounded-xl border border-divider bg-surface px-4 py-2 text-base ${className}`} {...selectProps} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className = "", ...textareaProps } = props;
  return <textarea className={`focus-ring w-full rounded-xl border border-divider bg-surface px-4 py-2 text-base placeholder:text-muted ${className}`} {...textareaProps} />;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-warm-border bg-warm px-4 py-8 text-center text-sm text-muted">{children}</div>;
}

export function LoadingState({ children = "정보를 불러오는 중입니다." }: { children?: ReactNode }) {
  return <div className="rounded-2xl border border-divider bg-surface px-4 py-8 text-center text-sm text-muted">{children}</div>;
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`rounded-xl bg-divider/80 ${className}`} aria-hidden="true" />;
}

export function SkeletonPanel({ children, label = "정보를 불러오는 중입니다." }: { children: ReactNode; label?: string }) {
  return (
    <div role="status" aria-label={label}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function ErrorState({ children, onRetry }: { children: ReactNode; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-divider bg-canvas px-4 py-8 text-center text-sm text-ink">
      <p>{children}</p>
      {onRetry && <Button type="button" variant="secondary" className="mt-4" onClick={onRetry}>다시 시도</Button>}
    </div>
  );
}
