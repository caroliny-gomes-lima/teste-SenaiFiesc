// integração com os endpoints da API para consultar o status da simulação e alterar o cenário de simulação.

import axios from "axios";
import { api } from "../api/client";

import type {
  SimulationScenario,
  SimulationStatus,
} from "../types/simulation.types";

function simulationError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 503) {
      return new Error("MongoDB indisponível. Tente novamente em instantes.");
    }

    if (error.response) {
      return new Error(
        `Não foi possível acessar a simulação. HTTP ${error.response.status}.`,
      );
    }
  }

  return new Error("Não foi possível acessar a API da simulação.");
}

export async function getSimulation(
  signal: AbortSignal,
): Promise<SimulationStatus> {
  try {
    const { data } = await api.get<SimulationStatus>("/api/simulation", {
      signal,
    });

    return data;
  } catch (error) {
    if (signal.aborted || axios.isCancel(error)) {
      throw error;
    }

    throw simulationError(error);
  }
}

// Função com serviço para alterar o cenário de simulação,
// enviando uma requisição PUT para a API.
export async function setSimulation(
  scenario: SimulationScenario,
): Promise<SimulationStatus> {
  try {
    const { data } = await api.put<SimulationStatus>("/api/simulation", {
      scenario,
    });

    return data;
  } catch (error) {
    throw simulationError(error);
  }
}
