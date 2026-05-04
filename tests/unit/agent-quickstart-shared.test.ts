import { describe, expect, it } from "vitest";
import {
  AGENT_API_BASE_URL,
  AGENT_QUICKSTART_URL,
  buildAgentSetupPrompt
} from "@/lib/agent-quickstart-shared";

describe("agent setup prompt", () => {
  it("points agents to the live API quickstart and Bearer key", () => {
    const prompt = buildAgentSetupPrompt({
      agentName: "openclaw1",
      apiKey: "ac_live_test_key",
      timezone: "Asia/Singapore"
    });

    expect(prompt).toContain(AGENT_QUICKSTART_URL);
    expect(prompt).toContain(AGENT_API_BASE_URL);
    expect(prompt).toContain("ac_live_test_key");
    expect(prompt).toContain("future commitments");
    expect(prompt).toContain("even if the owner does not explicitly say");
    expect(prompt).toContain("POST /api/agent/events/upsert");
    expect(prompt).toContain("Do not use beta.agentcalendar.net or localhost");
  });

  it("uses safe placeholders when an API key is not provided yet", () => {
    const prompt = buildAgentSetupPrompt({ agentName: "test-agent" });

    expect(prompt).toContain("PASTE_API_KEY_HERE");
    expect(prompt).toContain("Asia/Singapore");
  });
});
