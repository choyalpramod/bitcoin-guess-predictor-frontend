import {apiFetch} from "@/Api/Client/Client";
import type {
  MakeGuessPayload,
  MakeGuessResponse,
  PlayerGuessResponse,
  ResolveGuessPayload,
  ResolveGuessResponse
} from "@/Api/Guesses/Types";

export function makeGuess(payload: MakeGuessPayload) {
  return apiFetch<MakeGuessResponse>(`/api/guess`, {
    method: "POST",
    json: payload,
  });
}

export function resolveGuess(payload: ResolveGuessPayload) {
  return apiFetch<ResolveGuessResponse>(`/api/resolve`, {
    method: "POST",
    json: payload,
  });
}

export function getPlayerGuesses(userId: string) {
  return apiFetch<PlayerGuessResponse>(`/api/guesses/${userId}`, {
    method: "GET",
  });
}



