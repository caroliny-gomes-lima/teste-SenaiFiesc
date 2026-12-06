import type { Reading } from "../../../types/readings.types";

export type ChartSensor = "S01" | "S03";

export interface SensorInfo {
  name: string;
  unit: string | null;
  rule: string;
  note: string;
  minimum?: number;
  maximum?: number;
  threshold?: number;
}

export interface HistoryData {
  readings: Reading[];
  from: string;
  to: string;
}
