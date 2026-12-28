import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  eyebrow?: string;
  accent?: "teal" | "gold";
  onClick?: () => void;
  href?: string;
  showCornerArrow?: boolean;
  delay?: number;
  ariaLabel?: string;
}

export function BentoCard({
  children,
  className = "",
  eyebrow,
  accent = "gold",
  onClick,
  href,
  showCornerArrow = false,
  delay = 0,
  ariaLabel,
}: BentoCardProps) {
  const reduced = useReducedMotion();
  const isInteractive = Boolean(onClick || href);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const baseClasses = `bento-card group relative flex flex-col overflow-hidden rounded-2xl p-6 text-left ${
    accent === "gold" ? "bento-card-gold" : ""
  } ${isInteractive ? "cursor-pointer" : ""} ${className}`;

  const content = (
    <>
      {(eyebrow || showCornerArrow) && (
        <div className="relative z-10 mb-4 flex items-center justify-between gap-2">
          {eyebrow ? (
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A4AAB0]">
              {eyebrow}
            </span>
          ) : (
            <span />
          )}
          {showCornerArrow && (
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F2F4F1]/15 bg-[#151619] text-[#A4AAB0] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-[#FFC928] group-hover:bg-[#FFC928] group-hover:text-[#1C1D20]"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          )}
        </div>
      )}
      <div className="relative z-10 flex-1">{children}</div>
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noreferrer" : undefined}
        aria-label={ariaLabel}
        onMouseMove={handleMouseMove}
        initial={reduced ? false : { opacity: 0.45, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
        whileHover={reduced ? undefined : { y: -3 }}
        className={baseClasses}
      >
        {content}
      </motion.a>
    );
  }

  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        onMouseMove={handleMouseMove}
        initial={reduced ? false : { opacity: 0.45, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
        whileHover={reduced ? undefined : { y: -3 }}
        className={baseClasses}
      >
        {content}
      </motion.button>
    );
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      initial={reduced ? false : { opacity: 0.45, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={baseClasses}
    >
      {content}
    </motion.div>
  );
}
