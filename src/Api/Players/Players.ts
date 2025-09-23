import {apiFetch} from "@/Api/Client/Client";
import {CreatePlayerPayload, CreatePlayerResponse, PlayerStateResponse} from "@/Api/Players/Types";

export function createPlayer(payload: CreatePlayerPayload) {
  return apiFetch<CreatePlayerResponse>(`/api/player`, {
    method: "POST",
    json: payload,
  });
}

export function getPlayerState(userId: string, signal?: AbortSignal) {
  return apiFetch<PlayerStateResponse>(`/api/player/${userId}`, {
    method: "GET",
    cache: "no-store",
    signal,
  } as RequestInit);
}

