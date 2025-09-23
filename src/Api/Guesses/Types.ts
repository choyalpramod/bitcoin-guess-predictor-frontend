import {Result} from "@/Api/Players/Types";

export enum Direction {
  Up = "up",
  Down = "down",
}

export type MakeGuessPayload = {
  userId: string;
  direction: Direction;
};
export type ResolveGuessPayload = {
  userId: string;
  guessId: string;
};

export type LatestGuess = {
  guessId: string;
  direction: Direction;
  timestamp: number; // ms epoch
  resolved: boolean;
  result?: Result;
};

export type MakeGuessResponse = {
  success: boolean;
  data?: {
    message: string;
    guessId: string;
    timestamp: number;
  };
  error?: string;
};

export type ResolveGuessResponse = {
  success: boolean;
  data?: {
    message: string;
    result: Result;
    newScore: number;
    priceChange?: {
      initial: number;
      final: number;
      direction: Direction;
    };
  };
  error?: string;
};

export type PlayerGuessResponse = {
  success: boolean;
  data?: {
    latestGuesses: LatestGuess[];
  };
  error?: string;
};
