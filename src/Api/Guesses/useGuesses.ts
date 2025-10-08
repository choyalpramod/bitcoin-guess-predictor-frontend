import {apiFetch} from "@/Api/Client/Client";
import type {
  Direction,
  MakeGuessPayload,
  MakeGuessResponse,
  PlayerGuessResponse,
  ResolveGuessPayload,
  ResolveGuessResponse
} from "@/Api/Guesses/Types";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {guessesKeys} from "@/Api/Guesses/keys";
import {playerKeys} from "@/Api/Players/keys";

export function usePostMakeGuess(userId = '') {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (dir: Direction) => {
      if (!userId) throw new Error("No userId");
      const payload: MakeGuessPayload = {userId, direction: dir};
      return apiFetch<MakeGuessResponse>(`/api/guess`, {
        method: "POST",
        json: payload,
      });
    },
    onSuccess: () => {
      if (userId) {
        void qc.invalidateQueries({queryKey: playerKeys.player(userId)});
        void qc.invalidateQueries({queryKey: guessesKeys.guesses(userId)});
      }
    },
  })
}

export function usePostResolveGuess(userId = '') {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (guessId: string) => {
      if (!userId) throw new Error("No userId");

      const payload: ResolveGuessPayload = {userId, guessId};

      return apiFetch<ResolveGuessResponse>(`/api/resolve`, {
        method: "POST",
        json: payload,
      });
    },
    onSuccess: () => {
      if (userId) {

        void qc.invalidateQueries({queryKey: playerKeys.player(userId)});
        void qc.invalidateQueries({queryKey: guessesKeys.guesses(userId)});
      }
    },
  })
}

export function useGetPlayerGuesses(userId = '') {
  return useQuery<PlayerGuessResponse>(
    {
      queryKey: guessesKeys.guesses(userId),
      enabled: Boolean(userId),
      queryFn: async () => {
        if (!userId) return {success: false} as const;

        return await apiFetch<PlayerGuessResponse>(`/api/guesses/${userId}`, {
          method: "GET",
        });
      },
      staleTime: 5_000,
      refetchOnWindowFocus: true,
    }
  )
}



