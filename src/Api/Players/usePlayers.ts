import {apiFetch} from "@/Api/Client/Client";
import {CreatePlayerPayload, CreatePlayerResponse, PlayerStateResponse} from "@/Api/Players/Types";
import {useMutation, useQuery} from "@tanstack/react-query";
import {playerKeys} from "@/Api/Players/keys";

export function usePostCreatePlayer() {
  return useMutation({
    mutationFn: async (payload: CreatePlayerPayload) => {
      return apiFetch<CreatePlayerResponse>(`/api/player`, {
        method: "POST",
        json: payload,
      });
    },
  })
}

export function useGetPlayerState(userId = '') {
  return useQuery<PlayerStateResponse>(
    {
      queryKey: playerKeys.player(userId),
      enabled: Boolean(userId),
      queryFn: async ({signal}) => {
        if (!userId) return {success: false, error: "No userId"} as const;

        return await apiFetch<PlayerStateResponse>(`/api/player/${userId}`, {
          method: "GET",
          cache: "no-store",
          signal,
        } as RequestInit);
      },
      refetchInterval: 20_000,
      refetchOnWindowFocus: true,
      staleTime: 5_000,
      retry: 1,
    }
  )
}

