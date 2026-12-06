//hooks responsável por buscar leituras históricas da API.

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getReadings } from "../../../services/readings.service";
import type { HistorySearch } from "../types/historicTable.types";
import { toApiFilters } from "../../../utils/historyFilters";

export function useReadings(search: HistorySearch, paused: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (paused) {
      void queryClient.cancelQueries({
        queryKey: ["readings", "table"],
      });
    }
  }, [paused, queryClient]);

  return useQuery({
    queryKey: ["readings", "table", search],

    queryFn: ({ signal }) => getReadings(toApiFilters(search), signal),

    refetchInterval: paused ? false : 3000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: !paused,
  });
}
