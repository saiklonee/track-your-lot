import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { changeBoard, getBoard, type BoardChange } from './api';

export const useBoard = (factoryId: string) =>
  useQuery({
    queryKey: ['board', factoryId],
    queryFn: () => getBoard(factoryId),
  });

/** Changes the people, the steps or the name of a factory. */
export function useChangeBoard(factoryId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change: BoardChange) => changeBoard(factoryId, change),
    onSuccess: (board) => {
      queryClient.setQueryData(['board', factoryId], board);
      // The sidebar shows the factory and its owner. An open lot shows the steps.
      void queryClient.invalidateQueries({ queryKey: ['factories'] });
      void queryClient.invalidateQueries({ queryKey: ['lot', factoryId] });
    },
  });
}
