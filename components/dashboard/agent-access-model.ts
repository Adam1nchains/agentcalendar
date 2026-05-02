export type AgentAccessPanelAgent = {
  id: string;
  name: string;
  slug: string;
  status: "active" | "disabled";
  lastSeenAt: Date | null;
  apiKeys: {
    id: string;
    name: string;
    keyPrefix: string;
    createdAt: Date;
    lastUsedAt: Date | null;
  }[];
  _count: {
    apiKeys: number;
    events: number;
  };
};

export function formatActivityTimestamp(date: Date | null, intlLocale: string) {
  if (!date) {
    return null;
  }

  return new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}
