export type SensorId = "S01" | "S02" | "S03" | "S04" | "S06" | "S09";

export type AlertLevel = "NORMAL" | "ATENÇÃO" | "CRÍTICO";

export interface Reading {
  id: string;
  sensor_id: SensorId;
  sensor_name: string;
  value: number | string | boolean | number[];
  unit: string | null;
  timestamp: string;
  alert_level: AlertLevel;
}

export interface ReadingFilters {
  sensor_id?: SensorId;
  from?: string;
  to?: string;
  limit?: number;
  alert_level?: AlertLevel;
}

export type AlertFilters = Omit<ReadingFilters, "alert_level"> & {
  alert_level?: Exclude<AlertLevel, "NORMAL">;
};
