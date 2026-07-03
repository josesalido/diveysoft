"use client";

import { ReactNode } from "react";

type ResponsiveRecordListProps = {
  children: ReactNode;
  className?: string;
};

type ResponsiveRecordCardProps = {
  children: ReactNode;
  className?: string;
};

type ResponsiveRecordMetaProps = {
  label: string;
  children: ReactNode;
};

export function ResponsiveRecordList({ children, className = "" }: ResponsiveRecordListProps) {
  return (
    <div className={`space-y-3 md:hidden ${className}`} data-responsive-record-list>
      {children}
    </div>
  );
}

export function ResponsiveRecordCard({ children, className = "" }: ResponsiveRecordCardProps) {
  return (
    <article
      className={`rounded-2xl border border-[var(--app-border-soft)] bg-white p-4 shadow-[0_10px_28px_rgba(20,75,90,0.06)] ${className}`}
      data-responsive-record-card
    >
      {children}
    </article>
  );
}

export function ResponsiveRecordMeta({ label, children }: ResponsiveRecordMetaProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-[var(--app-border-subtle)] pt-3 text-sm">
      <span className="shrink-0 font-semibold text-[var(--app-text-muted)]">{label}</span>
      <div className="min-w-0 text-right font-medium text-[var(--app-text-primary)]">{children}</div>
    </div>
  );
}
