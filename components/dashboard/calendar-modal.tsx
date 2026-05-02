"use client";

import type { ReactNode } from "react";
import { type Locale, getDictionary } from "@/lib/i18n";

type CalendarModalProps = {
  locale: Locale;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function CalendarModal({ locale, title, onClose, children }: CalendarModalProps) {
  const copy = getDictionary(locale);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <p className="eyebrow subtle">{copy.dashboard.visualSchedule}</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="button secondary button-compact" onClick={onClose}>
            {copy.common.close}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
