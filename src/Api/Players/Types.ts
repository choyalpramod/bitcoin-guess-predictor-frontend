export type CreatePlayerResponse = {
  success: boolean;
  data?: {
    playerId: string;
    name: string;
    score: number;
    createdAt: string;
    lastActive: string;
  };
  error?: string;
};

export enum Direction {
  Up = "up",
  Down = "down",
}

export type CreatePlayerPayload = {
  name: string;
};

export enum Result {
  Win = "win",
  Lose = "lose",
}

export type LatestGuess = {
  guessId: string;
  direction: Direction;
  timestamp: number; // ms epoch
  resolved: boolean;
  result?: Result;
};

export type PlayerStateResponse = {
  success: boolean;
  data?: {
    score: number;
    currentPrice: number;
    latestGuess: LatestGuess | null;
  };
  error?: string;
};
