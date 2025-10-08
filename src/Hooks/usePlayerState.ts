"use client";

import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useGetPlayerState} from "@/Api/Players/usePlayers";
import {usePostResolveGuess} from "@/Api/Guesses/useGuesses";
import type {LatestGuess} from "@/Api/Guesses/Types";
import {Result} from "@/Api/Players/Types";

export function usePlayerState(userId = '') {
  const {data, isFetching} = useGetPlayerState(userId)

  const state = data?.data;

  // Derived flags
  const pending = state?.latestGuess && !state.latestGuess.resolved ? state.latestGuess : null;
  const canGuess = !!userId && (!state?.latestGuess || state.latestGuess.resolved);

  // Countdown seconds remaining until 60s have elapsed (0 once elapsed or if none pending)
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!pending) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [pending?.guessId]);

  const countdown = useMemo(() => {
    if (!pending) return 0;
    const elapsed = Math.floor((now - pending.timestamp) / 1000);
    return Math.max(0, 60 - elapsed);
  }, [now, pending?.timestamp]);

  // Result banner when a guess resolves
  const lastResolvedIdRef = useRef<string | null>(null);
  const [lastResult, setLastResult] = useState<{ result: Result } | null>(null);
  const clearLastResult = useCallback(() => setLastResult(null), []);

  useEffect(() => {
    const latestGuess = state?.latestGuess as LatestGuess || undefined;
    if (!latestGuess || !latestGuess.resolved) return;
    if (latestGuess.guessId !== lastResolvedIdRef.current && latestGuess.result) {
      lastResolvedIdRef.current = latestGuess.guessId;
      setLastResult({result: latestGuess.result});
    }
  }, [state?.latestGuess?.guessId, state?.latestGuess?.resolved, state?.latestGuess && state.latestGuess.result]);

  // Mutations
  const resolveMutation = usePostResolveGuess(userId)
  // Auto-resolve after 60s, throttled and driven by countdown tick
  const lastResolveAttemptRef = useRef<number>(0);

  useEffect(() => {
    if (!userId || !pending) return;
    if (countdown > 0) return; // still waiting for 60s to elapse

    const nowTs = Date.now();
    if (nowTs - lastResolveAttemptRef.current < 10_000) return;

    lastResolveAttemptRef.current = nowTs;
    resolveMutation.mutate(pending.guessId);
  }, [userId, pending?.guessId, countdown]);

  return {
    state,
    isFetching,
    canGuess,
    countdown,
    lastResult,
    clearLastResult,
    isResolving: resolveMutation.isPending,
  } as const;
}

