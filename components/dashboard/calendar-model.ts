export type CalendarAgentOption = {
  id: string;
  name: string;
  slug: string;
};

export type CalendarEventDisplayState = "upcoming" | "ongoing" | "past";

export type CalendarGridDay = {
  date: string;
  key: string;
  inCurrentMonth: boolean;
};

export type CalendarEventAgent = {
  id?: string;
  name: string;
  slug?: string;
};

export type CalendarEventSummary = {
  id: string;
  title: string;
  displayState: CalendarEventDisplayState;
  startAt: string;
  endAt: string;
  agent: CalendarEventAgent | null;
};

export type CalendarEventDetail = CalendarEventSummary & {
  description: string | null;
  timezone: string;
  externalRef: string | null;
  metadataJson: Record<string, unknown> | null;
  reminderMinutesBefore: number | null;
};

export type CalendarCreateDraft = {
  dateKey: string;
  agentId: string;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  timezone: string;
  externalRef: string;
  reminderMinutesBefore: number | null;
};

export function getCalendarEventDisplayState(
  event: Pick<CalendarEventSummary, "startAt" | "endAt">,
  now = new Date()
): CalendarEventDisplayState {
  const startAt = new Date(event.startAt);
  const endAt = new Date(event.endAt);

  if (now < startAt) {
    return "upcoming";
  }

  if (now >= endAt) {
    return "past";
  }

  return "ongoing";
}

export function toDateTimeLocalValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function startEndDraftFromDate(dateKey: string) {
  const start = new Date(`${dateKey}T09:00:00`);
  const end = new Date(`${dateKey}T10:00:00`);
  return {
    startAt: toDateTimeLocalValue(start),
    endAt: toDateTimeLocalValue(end)
  };
}
