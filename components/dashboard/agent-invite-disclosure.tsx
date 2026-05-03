"use client";

import { useState } from "react";
import { InviteAgentForm } from "@/components/dashboard/invite-agent-form";
import { type Locale, getDictionary } from "@/lib/i18n";

type AgentInviteDisclosureProps = {
  locale: Locale;
  timezone: string;
};

export function AgentInviteDisclosure({ locale, timezone }: AgentInviteDisclosureProps) {
  const copy = getDictionary(locale);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="sidebar-primary-action" data-open={isOpen}>
      <button
        type="button"
        className="agent-invite-summary"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="agent-invite-plus" aria-hidden="true">+</span>
        <span>{copy.dashboard.inviteAgentTitle}</span>
        <span className="agent-invite-caret" aria-hidden="true">▾</span>
      </button>
      <div className="sidebar-primary-action-body" aria-hidden={!isOpen}>
        <div className="sidebar-primary-action-body-inner">
          <InviteAgentForm
            locale={locale}
            defaultTimezone={timezone}
            onDone={() => setIsOpen(false)}
          />
        </div>
      </div>
    </section>
  );
}
