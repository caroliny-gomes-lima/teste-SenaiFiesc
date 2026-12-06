import { isSensorId } from "./readings";

import type { Reading, ReadingFilters } from "../types/readings.types";
import type {
  HistoryFormValues,
  HistoryPeriod,
  HistorySearch,
  TableSort,
} from "../pages/historicTable/types/historicTable.types";

export const LIMIT_OPTIONS = [50, 100, 500, 1000];

function iso(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
}

function localDate(value?: string) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 19);
}

export function validateHistorySearch(
  search: Record<string, unknown>,
): HistorySearch {
  const value = String(search.period ?? "15");

  const period: HistoryPeriod =
    value === "5" || value === "30" || value === "custom" ? value : "15";

  const from = iso(search.from);
  const to = iso(search.to);

  const custom = Boolean(
    period === "custom" && from && to && Date.parse(from) <= Date.parse(to),
  );

  const limit = Number(search.limit);
  const alert = search.alert_level;

  return {
    sensor_id: isSensorId(search.sensor_id) ? search.sensor_id : undefined,

    period: period === "custom" && !custom ? "15" : period,

    alert_level:
      alert === "NORMAL" || alert === "ATENÇÃO" || alert === "CRÍTICO"
        ? alert
        : undefined,

    limit: LIMIT_OPTIONS.includes(limit) ? limit : 100,

    from: custom ? from : undefined,
    to: custom ? to : undefined,
  };
}

export function toHistoryForm(search: HistorySearch): HistoryFormValues {
  return {
    sensorId: search.sensor_id ?? "",
    period: search.period ?? "15",
    alertLevel: search.alert_level ?? "",
    limit: String(search.limit ?? 100),
    from: localDate(search.from),
    to: localDate(search.to),
  };
}

export function toHistorySearch(values: HistoryFormValues): HistorySearch {
  return validateHistorySearch({
    sensor_id: values.sensorId,
    period: values.period,
    alert_level: values.alertLevel,
    limit: values.limit,

    from: values.period === "custom" ? values.from : undefined,

    to: values.period === "custom" ? values.to : undefined,
  });
}

export function toApiFilters(search: HistorySearch): ReadingFilters {
  const to = new Date();

  const minutes =
    search.period === "custom" ? 15 : Number(search.period ?? "15");

  const custom = search.period === "custom" && search.from && search.to;

  return {
    sensor_id: search.sensor_id,
    alert_level: search.alert_level,
    limit: search.limit ?? 100,

    from: custom
      ? search.from
      : new Date(to.getTime() - minutes * 60_000).toISOString(),

    to: custom ? search.to : to.toISOString(),
  };
}

export function sortReadings(readings: Reading[], sort: TableSort): Reading[] {
  const rank = {
    NORMAL: 0,
    ATENÇÃO: 1,
    CRÍTICO: 2,
  };

  return [...readings].sort((a, b) => {
    const comparison =
      sort.column === "sensor"
        ? a.sensor_id.localeCompare(b.sensor_id, "pt-BR", { numeric: true })
        : sort.column === "alert"
          ? rank[a.alert_level] - rank[b.alert_level]
          : Date.parse(a.timestamp) - Date.parse(b.timestamp);

    if (comparison !== 0) {
      return comparison * (sort.direction === "asc" ? 1 : -1);
    }

    return (
      Date.parse(b.timestamp) - Date.parse(a.timestamp) ||
      a.sensor_id.localeCompare(b.sensor_id) ||
      b.id.localeCompare(a.id)
    );
  });
}
