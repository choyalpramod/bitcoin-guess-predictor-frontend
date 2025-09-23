"use client";

import {LocalStoragePlayerInfo} from "@/Utils/Types";
import {BitcoinIcon} from "@/Components/svg/BitcoinIcon";
import {UserIcon} from "@/Components/svg/UserIcon";

type Props = {
  playerInfo: LocalStoragePlayerInfo | null;
  score: number | null;
};

export default function HeaderBar({score, playerInfo}: Props) {
  const playerName = playerInfo?.playerName ?? '';
  return (
    <header
      className="w-full flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40 dark:bg-neutral-900 dark:border-white/10">
      <div className="flex items-center gap-3">
        <BitcoinIcon/>
        <h1 className="font-semibold tracking-tight text-slate-800 dark:text-white">BTC Up/Down Game</h1>
      </div>

      <div className="flex items-center gap-6">
        {playerName && (
          <div className="hidden md:flex items-center gap-2 text-sm text-slate-600 dark:text-neutral-400">
            <UserIcon/>
            <span>{playerName}</span>
          </div>
        )}
        <div className="flex items-baseline gap-2">
          <span className="text-sm text-slate-600 dark:text-neutral-400">Score:</span>
          <span className="font-bold text-lg tabular-nums text-slate-900 dark:text-white">{score ?? '-'}</span>
        </div>
      </div>
    </header>
  );
}
