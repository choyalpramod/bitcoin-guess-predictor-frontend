import {useCallback, useEffect, useMemo, useState} from "react";
import {Direction} from "@/Api/Guesses/Types";
import {Result} from "@/Api/Players/Types";
import {UpArrowIcon} from "@/Components/svg/UpArrowIcon";
import {DownArrowIcon} from "@/Components/svg/DownArrowIcon";
import {SpinnerIcon} from "@/Components/svg/SpinnerIcon";
import {CheckIcon} from "@/Components/svg/CheckIcon";
import {CrossIcon} from "@/Components/svg/CrossIcon";

type Props = {
  price: number | null;
  canGuess: boolean;
  onGuess: (dir: Direction) => Promise<{ ok: boolean; error?: string }>;
  pendingSinceSec: number; // countdown seconds remaining; 0 if >=60s elapsed or no pending
  pendingActive: boolean; // true when a guess is pending (regardless of countdown)
  resolving?: boolean; // true when resolve API is in-flight
  lastResult: { result: Result } | null;
  onClearResult: () => void;
};

export default function GameCard(
  {
    price,
    canGuess,
    onGuess,
    pendingSinceSec,
    pendingActive,
    resolving,
    lastResult,
    onClearResult,
  }: Props) {
  const [submitting, setSubmitting] = useState<Direction | null>(null);
  const disabled = !canGuess || submitting !== null;

  useEffect(() => {
    if (!lastResult) return;
    const t = setTimeout(onClearResult, 3000);
    return () => clearTimeout(t);
  }, [lastResult, onClearResult]);

  const handle = useCallback(async (dir: Direction) => {
    if (disabled) return;
    setSubmitting(dir);
    const r = await onGuess(dir);
    if (!r.ok) {
      // In a real app, show toast; for now, simple alert
      alert(r.error || "Failed to submit guess");
    }
    setSubmitting(null);
  }, [disabled, onGuess]);

  // Keyboard shortcut: ArrowUp -> Up, ArrowDown -> Down
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        void handle(Direction.Up);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        void handle(Direction.Down);
      }
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handle]);

  const priceText = useMemo(() => {
    if (price == null) return "—";
    return `$${price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  }, [price]);

  return (
    <div
      className="w-full max-w-xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 dark:bg-neutral-900 dark:border-white/10">
      <div className="text-center mb-6">
        <div className="text-sm text-slate-500 dark:text-neutral-400">Current Price</div>
        <div className="text-3xl font-bold tracking-tight mt-1 text-slate-900 dark:text-white">{priceText}</div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => handle(Direction.Up)}
          disabled={disabled}
          className="inline-flex items-center justify-center rounded-lg px-4 py-3 text-base font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm disabled:shadow-none"
        >
          {submitting === Direction.Up ? (
            <>
              <SpinnerIcon/>
              <span>Submitting…</span>
            </>
          ) : (
            <>
              <UpArrowIcon/>
              <span>Guess Up</span>
            </>
          )}
        </button>
        <button
          onClick={() => handle(Direction.Down)}
          disabled={disabled}
          className="inline-flex items-center justify-center rounded-lg px-4 py-3 text-base font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-rose-500 text-white hover:bg-rose-600 shadow-sm disabled:shadow-none"
        >
          {submitting === Direction.Down ? (
            <>
              <SpinnerIcon/>
              <span>Submitting…</span>
            </>
          ) : (
            <>
              <DownArrowIcon/>
              <span>Guess Down</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-4 text-center min-h-[24px]">
        {pendingActive ? (
          pendingSinceSec > 0 ? (
            <div className="text-sm text-slate-600 dark:text-neutral-300">
              Next guess available in: <span className="font-medium">{pendingSinceSec}s</span>
            </div>
          ) : (
            <div className="text-sm text-slate-600 dark:text-neutral-300">
              {resolving ? "Resolving…" : "Waiting for price change…"}
            </div>
          )
        ) : (
          <div className="text-sm text-slate-400">Make a guess to start</div>
        )}
      </div>

      {lastResult ? (
        <div
          className={`mt-4 text-center text-sm font-medium rounded-md px-3 py-2 transition-all ${
            lastResult.result === Result.Win
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
              : "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20"
          }`}
        >
          {lastResult.result === Result.Win ? (
            <div className="flex items-center justify-center gap-2">
              <CheckIcon/>
              <span>You win! +1 point</span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <CrossIcon/>
              <span>You lost! -1 point</span>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
