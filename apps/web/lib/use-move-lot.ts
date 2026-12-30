import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Board, MoveRequest } from '@track-your-lot/shared';
import { moveLot } from './api';

/** Moves a lot, and keeps the board and the history on the screen up to date. */
export function useMoveLot(factoryId: string, lotId: string) {
  const queryClient = useQueryClient();
  const boardKey = ['board', factoryId];
  const lotKey = ['lot', factoryId, lotId];

  return useMutation({
    mutationFn: (move: MoveRequest) => moveLot(factoryId, lotId, move),
    onSuccess: (moved) => {
      queryClient.setQueryData(lotKey, moved);
      queryClient.setQueryData<Board>(
        boardKey,
        (board) =>
          board && {
            ...board,
            stages: moved.stages,
            lots: board.lots.map((lot) => (lot.id === moved.id ? moved : lot)),
          },
      );
    },
    onSettled: (_moved, error) => {
      const refreshed = Promise.all([
        queryClient.invalidateQueries({ queryKey: boardKey }),
        queryClient.invalidateQueries({ queryKey: lotKey }),
      ]);
      // After an error, wait: the person has to see where the lot is now.
      if (error) return refreshed;
    },
  });
}
