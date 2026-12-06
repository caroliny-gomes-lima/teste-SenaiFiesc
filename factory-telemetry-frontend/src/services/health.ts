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
    // Preserva o cancelamento solicitado pelo TanStack Query.
    if (axios.isCancel(error) || signal.aborted) {
      throw error;
    }

    // Mantém erros inesperados para serem tratados pela consulta.
    if (!axios.isAxiosError(error)) {
      throw error;
    }

    // A API respondeu que o MongoDB está indisponível.
    if (error.response?.status === 503) {
      throw new Error(
        "MongoDB indisponível. Tentando reconectar automaticamente.",
      );
    }

    // A requisição ultrapassou o tempo configurado.
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      throw new Error(
        "A API demorou para responder. Tentando novamente automaticamente.",
      );
    }

    // A API respondeu com outro status de erro.
    if (error.response) {
      throw new Error(
        `Não foi possível verificar os serviços. HTTP ${error.response.status}.`,
      );
    }

    // A requisição falhou sem uma resposta HTTP acessível.
    throw new Error(
      "Não foi possível acessar a API. Tentando reconectar automaticamente.",
    );
  }
}
