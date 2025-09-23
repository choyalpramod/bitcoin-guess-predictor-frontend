"use client";

import React, {useEffect, useRef, useState} from "react";
import {createPlayer} from "@/Api/Players/Players";
import {CreatePlayerPayload} from "@/Api/Players/Types";
import {setPlayerInfoToLocalStorage} from "@/Utils/Constants";

type Props = {
  open: boolean;
  onCreated: (args: { playerId: string; name: string }) => void;
};

export default function OnboardingModal({open, onCreated}: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isValid = name.trim().length >= 3;

  useEffect(() => {
    if (open) {
      // Defer focus to ensure element is present
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  async function handleSave() {
    if (!isValid || saving) return;
    setSaving(true);
    setError(null);
    try {
      const payload: CreatePlayerPayload = {name: name.trim()}
      const res = await createPlayer(payload);
      if (!res.success || !res.data) {
        setError(res.error ?? "Could not create player. Please try again.");
        setSaving(false);
        return;
      }
      const {playerId, name: savedName} = res.data;

      setPlayerInfoToLocalStorage({playerId, playerName: savedName});
      onCreated({playerId, name: savedName});
    } catch (e) {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && isValid && !saving) {
      e.preventDefault();
      void handleSave();
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40"/>

      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboard-title"
        className="relative z-10 w-[90%] max-w-sm rounded-xl bg-white text-black dark:bg-neutral-900 dark:text-white shadow-xl border border-black/10 dark:border-white/10 p-4"
      >
        <h2 id="onboard-title" className="text-base font-semibold mb-2">
          Welcome!
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-300 mb-4">
          Enter your name to get started (minimum 3 characters).
        </p>

        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Your name"
            className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            aria-invalid={!isValid && name.trim().length > 0}
            aria-describedby="name-help name-error"
          />
          <div id="name-help" className="text-xs text-neutral-500">
            Minimum 3 characters
          </div>
          {error ? (
            <div
              id="name-error"
              className="text-xs text-red-600 dark:text-red-400"
              role="alert"
            >
              {error}
            </div>
          ) : null}
          <button
            type="button"
            onClick={handleSave}
            disabled={!isValid || saving}
            className="mt-2 inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

