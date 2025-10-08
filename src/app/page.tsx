"use client";

import {useEffect, useState} from "react";
import {GameCard} from "@/Components/GameCard";
import {usePlayerState} from "@/Hooks/usePlayerState";
import {getPlayerInfoFromLocalStorage} from "@/Utils/Constants";
import {LocalStoragePlayerInfo} from "@/Utils/Types";
import {PlayerGuesses, OnboardingModal, HeaderBar} from "@/Components/GameCard";

export default function Home() {
  const [playerInfo, setPlayerInfo] = useState<LocalStoragePlayerInfo | null>(null);

  useEffect(() => {
    setPlayerInfo(getPlayerInfoFromLocalStorage());
  }, []);

  const {
    state,
    canGuess,
    countdown,
    lastResult,
    clearLastResult,
    isResolving
  } = usePlayerState(playerInfo?.playerId);

  const score = state?.score ?? null;
  const price = state?.currentPrice ?? null;
  const pendingActive = !!(state?.latestGuess && !state.latestGuess.resolved);
  const isOnboarded = Boolean(playerInfo);

  return (
    <div className="min-h-screen bg-[#f9fafb] dark:bg-neutral-950">
      <OnboardingModal
        open={!isOnboarded}
        onCreated={({playerId: id, name}) => {
          setPlayerInfo({playerId: id, playerName: name});
        }}
      />

      <HeaderBar
        score={score}
        playerInfo={playerInfo}
      />

      <main className="px-4 sm:px-6 py-8">
        <div className="max-w-xl mx-auto">
          <GameCard
            playerId={playerInfo?.playerId}
            price={price}
            canGuess={canGuess}
            pendingSinceSec={pendingActive ? countdown : 0}
            pendingActive={pendingActive}
            resolving={isResolving}
            lastResult={lastResult}
            onClearResult={clearLastResult}
          />
          <PlayerGuesses userId={playerInfo?.playerId}/>
        </div>
      </main>
    </div>
  );
}
