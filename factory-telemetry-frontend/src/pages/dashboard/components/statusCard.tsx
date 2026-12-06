import {
  LuCircleAlert,
  LuCircleCheck,
  LuShieldCheck,
  LuTriangleAlert,
} from "react-icons/lu";

import type {
  Reading,
} from "../../../types/readings.types";

import {
  ALERT_COLORS,
  formatReading,
  formatTimestamp,
} from "../../../utils/readings";

import { SENSOR_ORDER } from "../sensors";
import styles from "../styles/dashboard.module.css";

interface StatusCardProps {
  readings: Reading[];
  alerts: Reading[];
  loadingAlerts: boolean;
  alertsError?: string;
  stale?: boolean;
  paused?: boolean;
}

export default function StatusCard({
  readings,
  alerts,
  loadingAlerts,
  alertsError,
  stale = false,
  paused = false,
}: StatusCardProps) {
  const activeAlerts = readings.filter(
    (item) => item.alert_level !== "NORMAL",
  );

  const complete = SENSOR_ORDER.every(
    (id) =>
      readings.some(
        (reading) => reading.sensor_id === id,
      ),
  );

  const clock = (timestamp: string) =>
    new Date(timestamp).toLocaleTimeString("pt-BR");

  return (
    <aside
      className={`${styles.panel} ${styles.statusPanel}`}
    >
      <header className={styles.statusHeader}>
        <div>
          <h2 className={styles.panelTitle}>
            Condições da operação
          </h2>

          <p className={styles.muted}>
            {paused
              ? "Últimos dados recebidos · atualização pausada"
              : "Estado atual dos seis sensores"}
          </p>
        </div>

        <LuShieldCheck size={20} aria-hidden="true" />
      </header>

      <div className={styles.currentConditions}>
        {stale ? (
          <div
            className={styles.summaryBox}
            data-tone="warning"
          >
            <LuCircleAlert size={23} aria-hidden="true" />

            <div>
              <strong>Leituras desatualizadas</strong>

              <p>
                Aguardando novas leituras para confirmar
                as condições da operação.
              </p>
            </div>
          </div>
        ) : activeAlerts.length > 0 ? (
          <div className={styles.activeConditions}>
            {activeAlerts.map((reading) => (
              <div
                key={reading.sensor_id}
                className={styles.activeCondition}
                style={{
                  color: ALERT_COLORS[reading.alert_level],
                }}
              >
                <LuTriangleAlert
                  size={20}
                  aria-hidden="true"
                />

                <div>
                  <strong>
                    {reading.sensor_id}
                    {" · "}
                    {reading.sensor_name}
                  </strong>

                  <p>
                    {reading.alert_level}
                    {" · "}
                    {formatReading(reading)}
                    {" "}
                    {reading.unit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : complete ? (
          <div
            className={styles.summaryBox}
            data-tone="normal"
          >
            <LuCircleCheck size={23} aria-hidden="true" />

            <div>
              <strong>
                {paused
                  ? "Última condição observada"
                  : "Operação dentro dos limites"}
              </strong>

              <p>
                {paused
                  ? "Os seis sensores estavam sem alertas ativos."
                  : "Os seis sensores estão sem alertas ativos."}
              </p>
            </div>
          </div>
        ) : (
          <div
            className={styles.summaryBox}
            data-tone="unknown"
          >
            <LuCircleAlert size={23} aria-hidden="true" />

            <div>
              <strong>Aguardando leituras</strong>

              <p>
                {readings.length} de 6 sensores
                com dados disponíveis.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className={styles.recentHeading}>
        <h3>Alertas recentes</h3>
        <span>Últimas leituras em alerta</span>
      </div>

      {loadingAlerts && (
        <p className={styles.statusMessage}>
          {paused
            ? "Atualização pausada."
            : "Carregando alertas..."}
        </p>
      )}

      {alertsError && (
        <p role="alert" className={styles.statusError}>
          {alertsError}
        </p>
      )}

      {!loadingAlerts
        && !alertsError
        && alerts.length === 0 && (
          <p className={styles.statusMessage}>
            Nenhum alerta registrado.
          </p>
        )}

      <ul className={styles.recentList}>
        {alerts.map((reading) => (
          <li
            key={reading.id}
            title={`${formatReading(reading)} ${
              reading.unit ?? ""
            } · ${formatTimestamp(reading.timestamp)}`}
          >
            <span
              className={styles.eventIcon}
              style={{
                color: ALERT_COLORS[reading.alert_level],
              }}
            >
              <LuTriangleAlert
                size={15}
                aria-hidden="true"
              />
            </span>

            <span className={styles.eventContent}>
              <strong>
                {reading.sensor_id}
                {" · "}
                {reading.sensor_name}
              </strong>

              <span>{reading.alert_level}</span>
            </span>

            <time dateTime={reading.timestamp}>
              {clock(reading.timestamp)}
            </time>
          </li>
        ))}
      </ul>
    </aside>
  );
}