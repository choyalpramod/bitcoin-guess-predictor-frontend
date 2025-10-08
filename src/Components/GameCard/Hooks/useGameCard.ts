import {usePostMakeGuess} from "@/Api/Guesses/useGuesses";
import {useCallback, useEffect} from "react";
import {Direction} from "@/Api/Guesses/Types";

export const useGameCard = (canGuess: boolean, playerId = '') => {
  const {mutate: makeGuessMutation, isPending} = usePostMakeGuess(playerId);
  const isDisabled = !canGuess || isPending;

  const handle = useCallback(async (dir: Direction) => {
    if (isDisabled) return;

    makeGuessMutation(dir);
  }, [isDisabled]);

  // Keyboard shortcut: ArrowUp -> Up, ArrowDown -> Down
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        void handle(Direction.Up);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        void handle(Direction.Down);
      }
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handle]);

  return {
    handle,
    isDisabled,
    isPending
  }
}