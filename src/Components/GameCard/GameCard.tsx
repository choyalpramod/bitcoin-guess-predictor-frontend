import {useEffect, useMemo} from "react";
import {Direction} from "@/Api/Guesses/Types";
import {Result} from "@/Api/Players/Types";
import {UpArrowIcon} from "@/Components/Svg/UpArrowIcon";
import {DownArrowIcon} from "@/Components/Svg/DownArrowIcon";
import {SpinnerIcon} from "@/Components/Svg/SpinnerIcon";
import {CheckIcon} from "@/Components/Svg/CheckIcon";
import {CrossIcon} from "@/Components/Svg/CrossIcon";
import {useGameCard} from "@/Components/GameCard/Hooks/useGameCard";

type LastResult = {
  lastResult?: { result: Result } | null;
}

type Props = {
  playerId?: string;
  price: number | null;
  canGuess: boolean;
  pendingSinceSec: number; // countdown seconds remaining; 0 if >=60s elapsed or no pending
  pendingActive: boolean; // true when a guess is pending (regardless of countdown)
  resolving?: boolean; // true when resolve API is in-flight
  onClearResult: () => void;
} & LastResult;

export default function GameCard(
  {
    price,
    canGuess,
    pendingSinceSec,
    pendingActive,
    resolving,
    lastResult,
    onClearResult,
    playerId = ''
  }: Props) {
  const {handle, isDisabled, isPending} = useGameCard(canGuess, playerId)

  useEffect(() => {
    if (!lastResult) return;

    const timerId = setTimeout(onClearResult, 3000);

    return () => clearTimeout(timerId);
  }, [lastResult, onClearResult]);

  const priceText = useMemo(() => {
    if (price == null) return "—";
    return `$${price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  }, [price]);

  return (
    <div
      className="w-full max-w-xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 dark:bg-neutral-900 dark:border-white/10">
      <div className="text-center mb-6">
        <div className="text-sm text-slate-500 dark:text-neutral-400">Current Price</div>
        <div className="text-3xl font-bold tracking-tight mt-1 text-slate-900 dark:text-white">{priceText}</div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => handle(Direction.Up)}
          disabled={isDisabled}
          className="inline-flex items-center justify-center rounded-lg px-4 py-3 text-base font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm disabled:shadow-none"
        >
          {isPending ? (
            <>
              <SpinnerIcon/>
            </>
          ) : (
            <>
              <UpArrowIcon/>
              <span>Guess Up</span>
            </>
          )}
        </button>
        <button
          onClick={() => handle(Direction.Down)}
          disabled={isDisabled}
          className="inline-flex items-center justify-center rounded-lg px-4 py-3 text-base font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-rose-500 text-white hover:bg-rose-600 shadow-sm disabled:shadow-none"
        >
          {isPending ? (
            <>
              <SpinnerIcon/>
            </>
          ) : (
            <>
              <DownArrowIcon/>
              <span>Guess Down</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-4 text-center min-h-[24px]">
        {pendingActive ? (
          pendingSinceSec > 0 ? (
            <div className="text-sm text-slate-600 dark:text-neutral-300">
              Next guess available in: <span className="font-medium">{pendingSinceSec}s</span>
            </div>
          ) : (
            <div className="text-sm text-slate-600 dark:text-neutral-300">
              {resolving ? "Resolving…" : "Waiting for price change…"}
            </div>
          )
        ) : (
          <div className="text-sm text-slate-400">Make a guess to start</div>
        )}
      </div>

      <ResultBanner lastResult={lastResult}/>
    </div>
  );
}

const ResultBanner = ({lastResult}: LastResult) => {
  if (!lastResult) return null;

  const {result} = lastResult
  return (
    <div
      className={`mt-4 text-center text-sm font-medium rounded-md px-3 py-2 transition-all ${
        result === Result.Win
          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
          : "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20"
      }`}
    >
      {result === Result.Win ? (
        <div className="flex items-center justify-center gap-2">
          <CheckIcon/>
          <span>You win! +1 point</span>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <CrossIcon/>
          <span>You lost! -1 point</span>
        </div>
      )}
    </div>
  )
}