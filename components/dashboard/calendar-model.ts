export type CalendarAgentOption = {
  id: string;
  name: string;
  slug: string;
};

export type CalendarEventStatus = "scheduled" | "completed" | "cancelled";
export type CalendarEventTimeState = "future" | "ongoing" | "past";
export type CalendarEventDisplayState = CalendarEventTimeState | "cancelled";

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
  status: CalendarEventStatus;
  displayState: CalendarEventDisplayState;
  startAt: string;
  endAt: string;
  cancelledAt: string | null;
  agent: CalendarEventAgent | null;
};

export type CalendarEventDetail = CalendarEventSummary & {
  description: string | null;
  timezone: string;
  externalRef: string | null;
  metadataJson: Record<string, unknown> | null;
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
};

export function getCalendarEventDisplayState(
  event: Pick<CalendarEventSummary, "startAt" | "endAt" | "cancelledAt" | "status">,
  now = new Date()
): CalendarEventDisplayState {
  if (event.cancelledAt || event.status === "cancelled") {
    return "cancelled";
  }

  const startAt = new Date(event.startAt);
  const endAt = new Date(event.endAt);

  if (now < startAt) {
    return "future";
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
