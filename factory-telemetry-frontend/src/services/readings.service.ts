// integração com os endpoints da API para consultar leituras e alertas.

import axios from "axios";
import { api } from "../api/client";
import type {
  AlertFilters,
  Reading,
  ReadingFilters,
} from "../types/readings.types";

async function requestReadings(
  path: string,
  signal: AbortSignal,
  params?: ReadingFilters,
): Promise<Reading[]> {
  try {
    const response = await api.get<Reading[]>(path, {
      signal,
      params,
    });

    return response.data;
  } catch (error) {
    if (signal.aborted || axios.isCancel(error)) {
      throw error;
    }

    if (axios.isAxiosError(error)) {
      if (error.response?.status === 503) {
        throw new Error(
          "MongoDB indisponível. Tentando reconectar automaticamente.",
        );
      }

      if (error.response) {
        throw new Error(
          `Não foi possível consultar as leituras. HTTP ${error.response.status}.`,
        );
      }
    }

    throw new Error(
      "Não foi possível acessar a API. Tentando reconectar automaticamente.",
    );
  }
}

// Funções de consulta de leituras mais recentes.
export function getLatestReadings(signal: AbortSignal) {
  return requestReadings("/api/readings/latest", signal);
}

// Funções de consulta de leituras com filtros, como data, hora, tipo de leitura, etc.
export function getReadings(filters: ReadingFilters, signal: AbortSignal) {
  return requestReadings("/api/readings", signal, filters);
}

// Funções de consulta de alertas com filtros.
export function getAlerts(filters: AlertFilters, signal: AbortSignal) {
  return requestReadings("/api/alerts", signal, filters);
}
