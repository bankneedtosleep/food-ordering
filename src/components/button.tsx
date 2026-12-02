import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./button.module.css";

type Tone = "primary" | "quiet" | "ghost";

function classNameFor(tone: Tone, className?: string) {
  return [styles.root, tone === "quiet" ? styles.quiet : "", tone === "ghost" ? styles.ghost : "", className]
    .filter(Boolean)
    .join(" ");
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone };

export function Button({ tone = "primary", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={classNameFor(tone, className)} {...props} />;
}

export function ButtonLink({
  href,
  tone = "primary",
  className,
  children,
}: {
  href: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={classNameFor(tone, className)}>
      {children}
    </Link>
  );
}
