import type { AlertLevel, SensorId } from "../../../types/readings.types";

export type HistoryPeriod = "5" | "15" | "30" | "custom";

export interface HistorySearch {
  sensor_id?: SensorId;
  period?: HistoryPeriod;
  alert_level?: AlertLevel;
  limit?: number;
  from?: string;
  to?: string;
}

export interface HistoryFormValues {
  sensorId: SensorId | "";
  period: HistoryPeriod;
  alertLevel: AlertLevel | "";
  limit: string;
  from: string;
  to: string;
}

export type SortColumn = "sensor" | "timestamp" | "alert";

export interface TableSort {
  column: SortColumn;
  direction: "asc" | "desc";
}
