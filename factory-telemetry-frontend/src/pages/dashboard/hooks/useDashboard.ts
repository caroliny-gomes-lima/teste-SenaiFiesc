//Hook para o painel do dashboard, responsável buscar os dados de leitura dos sensores e alertas recentes do sistema

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getAlerts,
  getLatestReadings,
  getReadings,
} from "../../../services/readings.service";

import type { ChartSensor, HistoryData } from "../types/dashboardTypes";

export function useDashboard(
  sensorId: ChartSensor,
  minutes: number,
  paused = false,
) {
  const queryClient = useQueryClient();
  const interval = paused ? false : 3000;
  const enabled = !paused;

  useEffect(() => {
    if (!paused) return;

    void Promise.all([
      queryClient.cancelQueries({
        queryKey: ["readings", "latest"],
        exact: true,
      }),
      queryClient.cancelQueries({
        queryKey: ["readings", "history"],
      }),
      queryClient.cancelQueries({
        queryKey: ["readings", "sparkline"],
      }),
      queryClient.cancelQueries({
        queryKey: ["alerts", "recent"],
      }),
    ]);
  }, [paused, queryClient]);

  const latest = useQuery({
    queryKey: ["readings", "latest"],
    queryFn: ({ signal }) => getLatestReadings(signal),
    enabled,
    refetchInterval: interval,
  });

  const history = useQuery({
    queryKey: ["readings", "history", sensorId, minutes],

    queryFn: async ({ signal }): Promise<HistoryData> => {
      const to = new Date();

      const from = new Date(to.getTime() - minutes * 60_000);

      const readings = await getReadings(
        {
          sensor_id: sensorId,
          from: from.toISOString(),
          to: to.toISOString(),
          limit: 1000,
        },
        signal,
      );

      return {
        readings,
        from: from.toISOString(),
        to: to.toISOString(),
      };
    },

    enabled,
    refetchInterval: interval,
  });

  const alerts = useQuery({
    queryKey: ["alerts", "recent", 5],
    queryFn: ({ signal }) => getAlerts({ limit: 5 }, signal),
    enabled,
    refetchInterval: interval,
  });

  const rpm = useQuery({
    queryKey: ["readings", "sparkline", "S09"],

    queryFn: ({ signal }) =>
      getReadings(
        {
          sensor_id: "S09",
          limit: 60,
        },
        signal,
      ),

    enabled,
    refetchInterval: interval,
  });

  return {
    latest,
    history,
    alerts,
    rpm,
  };
}
