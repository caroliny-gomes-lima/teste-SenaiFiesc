//codigo da API responsável por verificar o status dos serviços, incluindo a API e o banco de dados.
// Ele faz uma requisição GET para o endpoint "/api/health" e retorna o status dos serviços.
// Caso ocorra algum erro durante a requisição, ele trata os erros específicos,
// como indisponibilidade do MongoDB, tempo de resposta da API ou problemas de conexão,
// lançando mensagens de erro apropriadas para cada caso.

import axios from "axios";
import { api } from "../api/client";

export interface HealthResponse {
  api: "online";
  database: "online";
  status_code: string;
}

export async function getHealth(signal: AbortSignal): Promise<HealthResponse> {
  try {
    const response = await api.get<HealthResponse>("/api/health", { signal });

    return response.data;
  } catch (error) {
    if (axios.isCancel(error) || signal.aborted) {
      throw error;
    }

    if (!axios.isAxiosError(error)) {
      throw error;
    }

    if (error.response?.status === 503) {
      throw new Error(
        "MongoDB indisponível. Tentando reconectar automaticamente.",
      );
    }

    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      throw new Error(
        "A API demorou para responder. Tentando novamente automaticamente.",
      );
    }

    if (error.response) {
      throw new Error(
        `Não foi possível verificar os serviços. HTTP ${error.response.status}.`,
      );
    }

    throw new Error(
      "Não foi possível acessar a API. Tentando reconectar automaticamente.",
    );
  }
}
