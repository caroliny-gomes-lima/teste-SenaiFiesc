import type { AlertLevel, Reading, SensorId } from "../types/readings.types";

export const ALERT_COLORS: Record<AlertLevel, string> = {
  NORMAL: "var(--ft-success)",
  ATENÇÃO: "var(--mantine-color-yellow-6)",
  CRÍTICO: "var(--ft-danger)",
};

export function isSensorId(value: unknown): value is SensorId {
  return ["S01", "S02", "S03", "S04", "S06", "S09"].some(
    (sensorId) => sensorId === value,
  );
}

export function formatNumber(value: number, decimals = 1) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatReading(reading?: Reading | null): string {
  if (!reading) {
    return "Sem leitura";
  }

  if (reading.sensor_id === "S06" && typeof reading.value === "boolean") {
    return reading.value ? "Ativada" : "Desativada";
  }

  if (Array.isArray(reading.value)) {
    return reading.value.map((value) => formatNumber(value, 2)).join(" / ");
  }

  if (typeof reading.value === "number") {
    return formatNumber(reading.value, reading.sensor_id === "S09" ? 0 : 1);
  }

  return String(reading.value);
}

export function formatTimestamp(value?: string) {
  if (!value) {
    return "Sem leitura";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Data indisponível";
  }

  return date.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "medium",
  });
}
