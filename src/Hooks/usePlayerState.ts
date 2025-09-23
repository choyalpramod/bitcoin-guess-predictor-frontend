"use client";

import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {getPlayerState} from "@/Api/Players/Players";
import {makeGuess as apiMakeGuess, resolveGuess as apiResolveGuess} from "@/Api/Guesses/Guesses";
import type {Direction, LatestGuess, MakeGuessPayload, ResolveGuessPayload} from "@/Api/Guesses/Types";
import {PlayerStateResponse, Result} from "@/Api/Players/Types";

export function usePlayerState(userId: string | undefined) {
  const qc = useQueryClient();

  const {data, isFetching, error} = useQuery<PlayerStateResponse>(
    {
      queryKey: ["player", userId],
      enabled: Boolean(userId),
      queryFn: async ({signal}) => {
        if (!userId) return {success: false, error: "No userId"} as const;
        return await getPlayerState(userId, signal);
      },
      refetchInterval: 20_000,
      refetchOnWindowFocus: true,
      staleTime: 5_000,
      retry: 1,
    }
  );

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
  useEffect(() => {
    const g = state?.latestGuess as LatestGuess | undefined | null;
    if (!g || !g.resolved) return;
    if (g.guessId !== lastResolvedIdRef.current && g.result) {
      lastResolvedIdRef.current = g.guessId;
      setLastResult({result: g.result});
    }
  }, [state?.latestGuess?.guessId, state?.latestGuess?.resolved, state?.latestGuess && (state.latestGuess as any).result]);
  const clearLastResult = useCallback(() => setLastResult(null), []);

  // Mutations
  const makeGuessMutation = useMutation({
    mutationFn: async (dir: Direction) => {
      if (!userId) throw new Error("No userId");
      const payload: MakeGuessPayload = {userId, direction: dir};
      return apiMakeGuess(payload);
    },
    onSuccess: () => {
      if (userId) {
        void qc.invalidateQueries({queryKey: ["player", userId]});
        void qc.invalidateQueries({queryKey: ["guesses", userId]});
      }
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async (guessId: string) => {
      if (!userId) throw new Error("No userId");
      const payload: ResolveGuessPayload = {userId, guessId};
      return apiResolveGuess(payload);
    },
    onSuccess: () => {
      if (userId) {
        void qc.invalidateQueries({queryKey: ["player", userId]});
        void qc.invalidateQueries({queryKey: ["guesses", userId]});
      }
    },
  });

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

  const makeGuess = useCallback(
    async (dir: Direction) => {
      try {
        const res = await makeGuessMutation.mutateAsync(dir);
        if (!res.success) return {ok: false as const, error: res.error || "Failed"};
        return {ok: true as const};
      } catch (e: any) {
        return {ok: false as const, error: e?.message || "Failed"};
      }
    },
    [makeGuessMutation]
  );

  return {
    state,
    isFetching,
    error: (error as any)?.message || data?.error || null,
    canGuess,
    countdown,
    lastResult,
    clearLastResult,
    makeGuess,
    isResolving: resolveMutation.isPending,
  } as const;
}

