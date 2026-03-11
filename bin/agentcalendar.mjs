#!/usr/bin/env node

import { readFile } from "node:fs/promises";

const commandReference = {
  version: 1,
  env: {
    AGENTCALENDAR_BASE_URL: "http://localhost:3000",
    AGENTCALENDAR_API_KEY: "required"
  },
  commands: {
    "events list": {
      description: "List events owned by the current agent.",
      options: ["--from", "--to", "--external-ref", "--json"]
    },
    "events get": {
      description: "Fetch one event by id.",
      arguments: ["eventId"],
      options: ["--json"]
    },
    "events create": {
      description: "Create an event.",
      required: ["--title", "--start", "--end"],
      options: [
        "--title",
        "--start",
        "--end",
        "--description",
        "--timezone",
        "--external-ref",
        "--metadata",
        "--metadata-file",
        "--status",
        "--stdin",
        "--json"
      ]
    },
    "events update": {
      description: "Update an event by id.",
      arguments: ["eventId"],
      options: [
        "--title",
        "--start",
        "--end",
        "--description",
        "--timezone",
        "--external-ref",
        "--metadata",
        "--metadata-file",
        "--status",
        "--stdin",
        "--json"
      ]
    },
    "events delete": {
      description: "Soft-delete an event by id.",
      arguments: ["eventId"],
      options: ["--json"]
    },
    "events complete": {
      description: "Mark an event as completed.",
      arguments: ["eventId"],
      options: ["--json"]
    },
    "events cancel": {
      description: "Mark an event as cancelled.",
      arguments: ["eventId"],
      options: ["--json"]
    },
    "events upsert": {
      description: "Create or replace an event by external reference.",
      required: ["--external-ref", "--title", "--start", "--end"],
      options: [
        "--title",
        "--start",
        "--end",
        "--description",
        "--timezone",
        "--external-ref",
        "--metadata",
        "--metadata-file",
        "--status",
        "--stdin",
        "--json"
      ]
    },
    "help --json": {
      description: "Print a machine-readable command reference."
    }
  }
};

function printUsage() {
  console.log(`AgentCalendar CLI

Usage:
  agentcalendar help [--json]
  agentcalendar events list [--from ISO] [--to ISO] [--external-ref REF] [--json]
  agentcalendar events get <event-id> [--json]
  agentcalendar events create --title TEXT --start ISO --end ISO [options]
  agentcalendar events update <event-id> [options]
  agentcalendar events delete <event-id> [--json]
  agentcalendar events complete <event-id> [--json]
  agentcalendar events cancel <event-id> [--json]
  agentcalendar events upsert --external-ref REF --title TEXT --start ISO --end ISO [options]

Global options:
  --base-url URL     Override AGENTCALENDAR_BASE_URL
  --api-key KEY      Override AGENTCALENDAR_API_KEY
  --json             Print raw JSON response
  --help             Show help

Create/update/upsert options:
  --title TEXT
  --start ISO
  --end ISO
  --description TEXT
  --timezone TZ
  --external-ref REF
  --status STATUS    scheduled | completed | cancelled
  --metadata JSON
  --metadata-file FILE
  --stdin            Read JSON body from stdin

Environment variables:
  AGENTCALENDAR_BASE_URL   Default: http://localhost:3000
  AGENTCALENDAR_API_KEY    Required unless --api-key is passed
`);
}

function parseArgv(argv) {
  const positionals = [];
  const options = {};

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (!token.startsWith("--")) {
      positionals.push(token);
      continue;
    }

    const key = token.slice(2);

    if (["json", "help", "stdin"].includes(key)) {
      options[key] = true;
      continue;
    }

    const next = argv[index + 1];

    if (!next || next.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }

    options[key] = next;
    index += 1;
  }

  return { positionals, options };
}

async function readStdin() {
  const chunks = [];

  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString("utf8").trim();
}

async function loadMetadata(options) {
  if (options["metadata-file"]) {
    const contents = await readFile(options["metadata-file"], "utf8");
    return JSON.parse(contents);
  }

  if (options.metadata) {
    return JSON.parse(options.metadata);
  }

  return undefined;
}

async function buildEventBody(command, options, eventId) {
  if (options.stdin) {
    const raw = await readStdin();

    if (!raw) {
      throw new Error("Expected JSON on stdin.");
    }

    return JSON.parse(raw);
  }

  const metadata = await loadMetadata(options);
  const body = {};

  if (options.title !== undefined) body.title = options.title;
  if (options.start !== undefined) body.startAt = options.start;
  if (options.end !== undefined) body.endAt = options.end;
  if (options.description !== undefined) body.description = options.description;
  if (options.timezone !== undefined) body.timezone = options.timezone;
  if (options["external-ref"] !== undefined) body.externalRef = options["external-ref"];
  if (options.status !== undefined) body.status = options.status;
  if (metadata !== undefined) body.metadata = metadata;

  if (["create", "upsert"].includes(command)) {
    for (const field of ["title", "startAt", "endAt"]) {
      if (!body[field]) {
        throw new Error(`Missing required option for ${command}: ${field}`);
      }
    }
  }

  if (command === "upsert" && !body.externalRef) {
    throw new Error("Missing required option for upsert: externalRef");
  }

  if (command === "update" && !eventId) {
    throw new Error("Missing event id for update.");
  }

  if (command === "update" && Object.keys(body).length === 0) {
    throw new Error("Provide at least one field to update, or use --stdin.");
  }

  return body;
}

function getConfig(options) {
  return {
    baseUrl: (options["base-url"] || process.env.AGENTCALENDAR_BASE_URL || "http://localhost:3000").replace(/\/$/, ""),
    apiKey: options["api-key"] || process.env.AGENTCALENDAR_API_KEY || "",
    json: Boolean(options.json)
  };
}

async function request(config, path, init = {}) {
  if (!config.apiKey) {
    throw new Error("Missing API key. Set AGENTCALENDAR_API_KEY or pass --api-key.");
  }

  const response = await fetch(`${config.baseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers || {})
    }
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error || `${response.status} ${response.statusText}`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

function printEvent(event) {
  console.log(`${event.id}  ${event.title}`);
  console.log(`  status: ${event.status}`);
  console.log(`  start:  ${event.startAt}`);
  console.log(`  end:    ${event.endAt}`);
  console.log(`  tz:     ${event.timezone}`);
  if (event.externalRef) console.log(`  ref:    ${event.externalRef}`);
  if (event.description) console.log(`  note:   ${event.description}`);
}

function printEvents(events) {
  if (!events.length) {
    console.log("No events found.");
    return;
  }

  for (const event of events) {
    console.log(`${event.id}  ${event.startAt}  ${event.title}  [${event.status}]`);
  }
}

async function main() {
  const { positionals, options } = parseArgv(process.argv.slice(2));
  const [resource, command, maybeEventId] = positionals;

  if (options.help || positionals.length === 0 || resource === "help") {
    if (options.json) {
      console.log(JSON.stringify(commandReference, null, 2));
      return;
    }
    printUsage();
    return;
  }

  if (resource !== "events") {
    throw new Error(`Unsupported resource: ${resource}`);
  }

  const config = getConfig(options);

  if (command === "list") {
    const search = new URLSearchParams();
    if (options.from) search.set("from", options.from);
    if (options.to) search.set("to", options.to);
    if (options["external-ref"]) search.set("externalRef", options["external-ref"]);
    const suffix = search.toString() ? `?${search.toString()}` : "";
    const payload = await request(config, `/api/agent/events${suffix}`);
    if (config.json) {
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    printEvents(payload.events || []);
    return;
  }

  if (command === "get") {
    if (!maybeEventId) {
      throw new Error("Usage: agentcalendar events get <event-id>");
    }
    const payload = await request(config, `/api/agent/events/${maybeEventId}`);
    if (config.json) {
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    printEvent(payload.event);
    return;
  }

  if (command === "create") {
    const body = await buildEventBody("create", options);
    const payload = await request(config, "/api/agent/events", {
      method: "POST",
      body: JSON.stringify(body)
    });
    if (config.json) {
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    console.log("Created event:");
    printEvent(payload.event);
    return;
  }

  if (command === "update") {
    if (!maybeEventId) {
      throw new Error("Usage: agentcalendar events update <event-id> [options]");
    }
    const body = await buildEventBody("update", options, maybeEventId);
    const payload = await request(config, `/api/agent/events/${maybeEventId}`, {
      method: "PATCH",
      body: JSON.stringify(body)
    });
    if (config.json) {
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    console.log("Updated event:");
    printEvent(payload.event);
    return;
  }

  if (command === "delete") {
    if (!maybeEventId) {
      throw new Error("Usage: agentcalendar events delete <event-id>");
    }
    const payload = await request(config, `/api/agent/events/${maybeEventId}`, {
      method: "DELETE"
    });
    if (config.json) {
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    console.log(`Deleted event ${maybeEventId}.`);
    return;
  }

  if (command === "complete" || command === "cancel") {
    if (!maybeEventId) {
      throw new Error(`Usage: agentcalendar events ${command} <event-id>`);
    }
    const status = command === "complete" ? "completed" : "cancelled";
    const payload = await request(config, `/api/agent/events/${maybeEventId}`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    if (config.json) {
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    console.log(`${command === "complete" ? "Completed" : "Cancelled"} event:`);
    printEvent(payload.event);
    return;
  }

  if (command === "upsert") {
    const body = await buildEventBody("upsert", options);
    const payload = await request(config, "/api/agent/events/upsert", {
      method: "POST",
      body: JSON.stringify(body)
    });
    if (config.json) {
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    console.log(`${payload.mode === "created" ? "Created" : "Updated"} event via upsert:`);
    printEvent(payload.event);
    return;
  }

  throw new Error(`Unsupported events command: ${command}`);
}

main().catch((error) => {
  console.error(`agentcalendar: ${error.message}`);
  process.exitCode = 1;
});
