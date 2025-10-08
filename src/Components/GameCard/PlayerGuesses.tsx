import React from "react";
import {useGetPlayerGuesses} from "@/Api/Guesses/useGuesses";
import {Direction, LatestGuess} from "@/Api/Guesses/Types";
import {UpArrowIcon} from "@/Components/Svg/UpArrowIcon";
import {DownArrowIcon} from "@/Components/Svg/DownArrowIcon";
import {CheckIcon} from "@/Components/Svg/CheckIcon";
import {CrossIcon} from "@/Components/Svg/CrossIcon";
import {SpinnerIcon} from "@/Components/Svg/SpinnerIcon";
import {EmptyDocumentIcon} from "@/Components/Svg/EmptyDocumentIcon";

function timeFormat(ts?: number | string) {
  if (ts == null) return "-";

  const d = new Date(Number(ts));
  if (Number.isNaN(d.getTime())) return "-";

  const pad = (v: number) => v.toString().padStart(2, '0');
  const day = pad(d.getDate());
  const month = pad(d.getMonth() + 1);
  const year = d.getFullYear();
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

type Props = {
  userId?: string;
};

export default function PlayerGuesses({userId}: Props) {
  const {data, isLoading, isError, error, isSuccess} = useGetPlayerGuesses(userId);

  if (!userId) return null;

  const guessesList: LatestGuess[] = data?.data?.latestGuesses || [] as LatestGuess[];

  return (
    <div
      className="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-6 dark:bg-neutral-900 dark:border-white/10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-slate-900 dark:text-neutral-100">Recent Guesses</h3>
        <div className="text-xs text-slate-500 dark:text-neutral-400">
          Showing last {guessesList.length} of up to 5
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center gap-3 py-8 text-sm text-slate-500">
          <SpinnerIcon className="w-4 h-4"/>
          <span>Loading guesses...</span>
        </div>
      )}
      {isError && (
        <div className="flex items-center justify-center gap-3 py-8 text-sm text-red-600">
          <CrossIcon className="w-4 h-4"/>
          <span>{(error as any)?.message || "Failed to load"}</span>
        </div>
      )}
      {isSuccess && guessesList.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-3 py-8 text-sm text-slate-500">
          <EmptyDocumentIcon/>
          <span>No recent guesses</span>
        </div>
      )}
      {guessesList.length > 0 && (
        <ul className="space-y-3">
          {guessesList.map((guess) => (
            <Guess key={guess.guessId} guess={guess}/>
          ))}
        </ul>
      )}
    </div>
  );
}

const Guess = ({guess}: { guess: LatestGuess }) => {
  return (
    <li
      className={`flex items-center gap-4 p-3 rounded-lg border ${
        guess.resolved
          ? guess.result === 'win'
            ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20'
            : 'bg-rose-50 border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/20'
          : 'bg-white border-slate-200 dark:bg-neutral-800/50 dark:border-neutral-800/50'
      }`}
    >
      <div className={`flex-shrink-0 p-2 rounded-md ${
        guess.direction === 'up'
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
          : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400'
      }`}>
        {guess.direction === Direction.Up ?
          <UpArrowIcon className="w-4 h-4"/> :
          <DownArrowIcon className="w-4 h-4"/>
        }
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <div className="text-sm font-medium text-slate-900 dark:text-neutral-100">
            {guess.direction === Direction.Up ? 'Guessed Up' : 'Guessed Down'}
          </div>
          <div className="text-xs text-slate-500 dark:text-neutral-400 tabular-nums">
            {timeFormat(guess.timestamp)}
          </div>
        </div>

        <div className="mt-1 flex items-center gap-2">
          {guess.resolved ? (
            <div className={`flex items-center gap-1.5 text-xs font-medium ${
              guess.result === 'win'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}>
              {guess.result === 'win' ?
                <CheckIcon className="w-4 h-4"/> :
                <CrossIcon className="w-4 h-4"/>
              }
              <span>{guess.result === 'win' ? 'Correct! +1 point' : 'Wrong! -1 point'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-neutral-400">
              <SpinnerIcon className="w-4 h-4"/>
              <span>Waiting for result...</span>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}