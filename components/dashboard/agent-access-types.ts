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
