export type HealthCheckState = "ok" | "degraded";

export type HealthPayload = {
  service: "agentcalendar";
  status: HealthCheckState;
  timestamp: string;
  checks: {
    database: {
      status: HealthCheckState;
    };
  };
};

export function buildHealthPayload(input: {
  databaseOk: boolean;
  now?: Date;
}): HealthPayload {
  const databaseStatus: HealthCheckState = input.databaseOk ? "ok" : "degraded";

  return {
    service: "agentcalendar",
    status: input.databaseOk ? "ok" : "degraded",
    timestamp: (input.now ?? new Date()).toISOString(),
    checks: {
      database: {
        status: databaseStatus
      }
    }
  };
}
