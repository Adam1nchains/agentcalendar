"use client";

import {
  type CalendarAgentOption,
  type CalendarEventStatus
} from "@/components/dashboard/calendar-model";
import { type Locale, getDictionary, translateStatus } from "@/lib/i18n";

type EventFormValues = {
  agentId?: string;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  timezone: string;
  externalRef: string;
  status: CalendarEventStatus;
  metadataJson?: Record<string, unknown> | null;
};

type CalendarEventFormFieldsProps = {
  locale: Locale;
  values: EventFormValues;
  agents?: CalendarAgentOption[];
  showAgentSelect?: boolean;
};

export function CalendarEventFormFields({
  locale,
  values,
  agents = [],
  showAgentSelect = false
}: CalendarEventFormFieldsProps) {
  const copy = getDictionary(locale);

  return (
    <>
      {showAgentSelect ? (
        <label>
          {copy.eventForms.agentOwner}
          <select name="agentId" defaultValue={values.agentId ?? ""}>
            <option value="">{copy.common.personalOnly}</option>
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name} ({agent.slug})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        {copy.eventForms.title}
        <input type="text" name="title" defaultValue={values.title} required />
      </label>
      <label>
        {copy.eventForms.description}
        <textarea name="description" defaultValue={values.description} rows={3} />
      </label>
      <label>
        {copy.eventForms.startTime}
        <input type="datetime-local" name="startAt" defaultValue={values.startAt} required />
      </label>
      <label>
        {copy.eventForms.endTime}
        <input type="datetime-local" name="endAt" defaultValue={values.endAt} required />
      </label>
      <details className="advanced-fields">
        <summary>{copy.dashboard.advancedEventOptions}</summary>
        <p>{copy.dashboard.advancedEventHelp}</p>
        <label>
          {copy.eventForms.timezone}
          <input type="text" name="timezone" defaultValue={values.timezone} required />
        </label>
        <label>
          {copy.eventForms.status}
          <select name="status" defaultValue={values.status}>
            <option value="scheduled">{translateStatus(locale, "scheduled")}</option>
            <option value="completed">{translateStatus(locale, "completed")}</option>
            <option value="cancelled">{translateStatus(locale, "cancelled")}</option>
          </select>
        </label>
        <label>
          {copy.eventForms.externalRef}
          <input type="text" name="externalRef" defaultValue={values.externalRef} />
        </label>
        {values.metadataJson ? (
          <pre className="json-inline">{JSON.stringify(values.metadataJson, null, 2)}</pre>
        ) : null}
      </details>
    </>
  );
}
