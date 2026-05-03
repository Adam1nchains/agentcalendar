"use client";

import { KeyboardEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { type Locale } from "@/lib/i18n";

type EditableAgentNameProps = {
  locale: Locale;
  agentId: string;
  name: string;
};

export function EditableAgentName({ locale, agentId, name }: EditableAgentNameProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startEditing() {
    setDraftName(name);
    setError(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    setDraftName(name);
    setError(null);
    setIsEditing(false);
  }

  async function saveName() {
    const nextName = draftName.trim();

    if (nextName === name) {
      setIsEditing(false);
      return;
    }

    if (nextName.length < 2 || nextName.length > 50) {
      setError(locale === "zh" ? "名称需要 2 到 50 个字符。" : "Name must be 2 to 50 characters.");
      return;
    }

    setIsSaving(true);
    setError(null);

    const response = await fetch(`/api/agents/${agentId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name: nextName })
    });

    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;

    setIsSaving(false);

    if (!response.ok) {
      setError(payload?.error ?? (locale === "zh" ? "暂时无法重命名 agent。" : "Unable to rename agent."));
      return;
    }

    setIsEditing(false);
    router.refresh();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void saveName();
    }

    if (event.key === "Escape") {
      cancelEditing();
    }
  }

  if (isEditing) {
    return (
      <div className="agent-name-edit">
        <input
          autoFocus
          value={draftName}
          disabled={isSaving}
          onBlur={() => void saveName()}
          onChange={(event) => setDraftName(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        {error ? <p className="notice error inline-notice">{error}</p> : null}
      </div>
    );
  }

  return (
    <button
      type="button"
      className="agent-name-edit-trigger"
      title={locale === "zh" ? "双击重命名 agent" : "Double-click to rename agent"}
      onDoubleClick={startEditing}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          startEditing();
        }
      }}
    >
      {name}
    </button>
  );
}
