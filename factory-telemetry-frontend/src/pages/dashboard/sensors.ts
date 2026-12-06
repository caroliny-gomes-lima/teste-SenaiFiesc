import type { SensorId } from "../../types/readings.types";
import type { SensorInfo } from "./types/dashboardTypes";

export const SENSORS: Record<SensorId, SensorInfo> = {
  S01: {
    name: "Temperatura",
    unit: "°C",
    minimum: 20,
    maximum: 1000,
    threshold: 850,
    rule: "Atenção quando a temperatura ultrapassa 850 °C.",
    note: "Atenção acima de 850 °C",
  },

  S02: {
    name: "Pressão",
    unit: "Bar",
    minimum: 0,
    maximum: 250,
    threshold: 200,
    rule: "Crítico quando a pressão ultrapassa 200 Bar.",
    note: "Crítico acima de 200 Bar",
  },

  S03: {
    name: "Vibração",
    unit: "RMS",
    rule: "Leitura dos eixos X, Y e Z. Sem limite de alerta definido.",
    note: "Três componentes · informativo",
  },

  S04: {
    name: "Status da máquina",
    unit: null,
    rule: "Atenção quando o status da máquina é FALHA.",
    note: "Estado atual da produção",
  },

  S06: {
    name: "Barreira de segurança",
    unit: null,
    rule: "Crítico quando a barreira está desativada (false).",
    note: "Proteção da operação",
  },

  S09: {
    name: "Rotação",
    unit: "RPM",
    rule: "Atenção quando a rotação ultrapassa 3.200 RPM.",
    note: "Atenção acima de 3.200 RPM",
  },
};

export const SENSOR_ORDER: SensorId[] = [
  "S01",
  "S02",
  "S03",
  "S04",
  "S06",
  "S09",
];
