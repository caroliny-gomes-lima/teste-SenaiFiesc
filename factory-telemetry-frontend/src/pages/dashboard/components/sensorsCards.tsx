import {
  LuCheck,
  LuTriangleAlert,
} from "react-icons/lu";
import { MdFactory } from 'react-icons/md';
import { FaShieldAlt } from "react-icons/fa";
import { GoShieldX } from "react-icons/go";

import type {
  Reading,
  SensorId,
} from "../../../types/readings.types";

import {
  ALERT_COLORS,
  formatNumber,
  formatReading,
} from "../../../utils/readings";

import { SENSORS, SENSOR_ORDER } from "../sensors";
import Gauge from "./gauge";
import Sparkline from "./sparklineChart";

import styles from "../styles/dashboard.module.css";


interface SensorsCardsProps {
  readings: Reading[];
  rpmReadings?: Reading[];
  onSelect: (sensorId: SensorId) => void;
}

function sensorNote(
  sensorId: SensorId,
  reading?: Reading,
) {
  if (!reading) return "Aguardando leitura";

  if (sensorId === "S04") {
    const notes: Record<string, string> = {
      OPERANDO: "Produção em andamento",
      AGUARDANDO: "Aguardando início da operação",
      FALHA: "Verifique as condições da máquina",
      MANUTENÇÃO: "Equipamento em manutenção",
    };

    return notes[String(reading.value)]
      ?? SENSORS[sensorId].note;
  }

  if (
    sensorId === "S06"
    && typeof reading.value === "boolean"
  ) {
    return reading.value
      ? "true · proteção disponível"
      : "false · proteção indisponível";
  }

  return SENSORS[sensorId].note;
}

export default function SensorsCards({
  readings,
  rpmReadings = [],
  onSelect,
}: SensorsCardsProps) {
  return (
    <section aria-labelledby="realtime-sensors-title">
      <div className={styles.sectionHeading}>
        <div className={styles.headingGroup}>
          <h2 id="realtime-sensors-title">
            Sensores em tempo real
          </h2>

          <span className={styles.countBadge}>
            6 sensores
          </span>
        </div>

        <span className={styles.sectionNote}>
          Clique em um sensor para ver os detalhes
        </span>
      </div>

      <div className={styles.cards}>
        {SENSOR_ORDER.map((sensorId) => {
          const info = SENSORS[sensorId];

          const reading = readings.find(
            (item) => item.sensor_id === sensorId,
          );

          const color = reading
            ? ALERT_COLORS[reading.alert_level]
            : "var(--ft-muted)";

          const hasGauge =
            sensorId === "S01"
            || sensorId === "S02";

          const StateIcon =
            reading?.alert_level === "NORMAL"
              ? LuCheck
              : LuTriangleAlert;

          const BarrierIcon =
            reading?.value === true
              ? FaShieldAlt
              : reading?.value === false
                ? GoShieldX
                : FaShieldAlt;

          return (
            <article
              key={sensorId}
              className={styles.card}
              data-level={reading?.alert_level}
            >
              <button
                type="button"
                className={styles.cardButton}
                onClick={() => onSelect(sensorId)}
                disabled={!reading}
                aria-label={`Ver detalhes de ${info.name}`}
              >
                <span className={styles.cardHeading}>
                  <span className={styles.sensorId}>
                    {sensorId}
                  </span>

                  <span
                    className={styles.alertBadge}
                    style={{ color }}
                  >
                    {reading && (
                      <StateIcon
                        size={12}
                        aria-hidden="true"
                      />
                    )}

                    {reading?.alert_level ?? "SEM LEITURA"}
                  </span>
                </span>

                <span className={styles.sensorName}>
                  {info.name}
                </span>

                {hasGauge
                  && typeof reading?.value === "number" ? (
                    <Gauge
                      value={reading.value}
                      minimum={info.minimum ?? 0}
                      maximum={info.maximum ?? 1}
                      threshold={info.threshold}
                      thresholdColor={
                        sensorId === "S02"
                          ? ALERT_COLORS.CRÍTICO
                          : ALERT_COLORS.ATENÇÃO
                      }
                      unit={info.unit ?? ""}
                      color={color}
                    />
                  ) : sensorId === "S03"
                    && Array.isArray(reading?.value) ? (
                      <span className={styles.axes}>
                        {reading.value
                          .slice(0, 3)
                          .map((value, index) => (
                            <span
                              key={index}
                              className={styles.axisRow}
                              data-axis={index}
                            >
                              <small className={styles.axisTag}>
                                {["X", "Y", "Z"][index]}
                              </small>

                              <strong>
                                {formatNumber(value, 2)}
                              </strong>

                              <span className={styles.axisUnit}>
                                RMS
                              </span>
                            </span>
                          ))}
                      </span>
                    ) : sensorId === "S04"
                      || sensorId === "S06" ? (
                        <span
                          className={styles.stateBlock}
                          style={{ color }}
                        >
                          <span className={styles.stateVisual}>
                            {sensorId === "S04" ? (
                              <MdFactory
                                size={42}
                                aria-hidden="true"
                              />
                            ) : (
                              <BarrierIcon
                                size={42}
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            )}
                          </span>

                          <span className={styles.stateValue}>
                            {formatReading(reading)}
                          </span>
                        </span>
                      ) : sensorId === "S09" ? (
                        <span className={styles.rpmBlock}>
                          <span className={styles.rpmValue}>
                            {formatReading(reading)}
                            {" "}
                            <small>RPM</small>
                          </span>

                          <Sparkline
                            readings={rpmReadings}
                            color={color}
                          />
                        </span>
                      ) : (
                        <span className={styles.sensorValue}>
                          {formatReading(reading)}
                        </span>
                      )}

                <span
                  className={styles.cardHint}
                  style={{
                    color:
                      reading
                      && reading.alert_level !== "NORMAL"
                        ? color
                        : undefined,
                  }}
                >
                  {sensorNote(sensorId, reading)}
                </span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}