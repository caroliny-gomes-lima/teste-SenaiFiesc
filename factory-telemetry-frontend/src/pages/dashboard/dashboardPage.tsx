import { useState } from "react";
import { Alert, Loader } from "@mantine/core";
import { LuPause, LuPlay } from "react-icons/lu";

import type {
  SensorId,
} from "../../types/readings.types";

import type {
  ChartSensor,
} from "./types/dashboardTypes";

import { useDashboard } from "./hooks/useDashboard";

import SensorsCards from "./components/sensorsCards";
import HistoryPanel from "./components/historyPanel";
import StatusCard from "./components/statusCard";
import CardModal from "./components/cardModal";
import ScenarioControl from "./components/scenarioControl";

import styles from "./styles/dashboard.module.css";

export default function DashboardPage() {
  const [
    selectedSensor,
    setSelectedSensor,
  ] = useState<SensorId | null>(null);

  const [
    chartSensor,
    setChartSensor,
  ] = useState<ChartSensor>("S01");

  const [minutes, setMinutes] = useState(15);
  const [paused, setPaused] = useState(false);

  const {
    latest,
    history,
    alerts,
    rpm,
  } = useDashboard(chartSensor, minutes, paused);

  const readings = latest.data ?? [];

  const selectedReading = readings.find(
    (reading) =>
      reading.sensor_id === selectedSensor,
  ) ?? null;

  const newest = [...readings].sort(
    (a, b) =>
      Date.parse(b.timestamp)
      - Date.parse(a.timestamp),
  )[0];

  const outdated = Boolean(
    newest
    && latest.dataUpdatedAt
      - Date.parse(newest.timestamp)
      > 15_000,
  );

  const live =
    !paused
    && !latest.isError
    && !outdated
    && readings.length > 0;

  const connectionLabel = paused
    ? "Pausado"
    : latest.isError
      ? "Reconectando"
      : outdated
        ? "Sem atualização"
        : readings.length === 0
          ? "Aguardando dados"
          : "Ao vivo";

  return (
    <div className={styles.dashboard}>
      <header className={styles.pageHeading}>
        <div>
          <h1>
            Linha de produção <span>01</span>
          </h1>

          <p className={styles.muted}>
            O que acontece na operação, em um só lugar.
          </p>
        </div>

        <div className={styles.liveControls}>
          <div
            className={styles.updateInfo}
            data-live={live}
          >
            <span className={styles.liveLabel}>
              <i />
              {connectionLabel}
            </span>

            <span>
              Atualizado às
              {" "}
              {newest
                ? new Date(
                  newest.timestamp,
                ).toLocaleTimeString("pt-BR")
                : "—"}
            </span>
          </div>

          <button
            type="button"
            className={styles.pauseButton}
            onClick={() => setPaused(!paused)}
            aria-pressed={paused}
          >
            {paused ? (
              <LuPlay size={14} aria-hidden="true" />
            ) : (
              <LuPause size={14} aria-hidden="true" />
            )}

            {paused ? "Retomar" : "Pausar"}
          </button>

          {latest.isPending && !paused && (
            <Loader
              size="sm"
              aria-label="Carregando leituras"
            />
          )}
        </div>
      </header>

      <ScenarioControl paused={paused} />

      {latest.isError && (
        <Alert
          color="red"
          title="Não foi possível atualizar as leituras"
          role="alert"
        >
          {latest.error.message}

          {readings.length > 0
            && " Os valores exibidos são os últimos recebidos."}
        </Alert>
      )}

      {outdated && !latest.isError && !paused && (
        <Alert
          color="yellow"
          title="Leituras sem atualização recente"
          role="status"
        >
          A API está respondendo, mas não há novas
          leituras há mais de 15 segundos.
          Verifique se o simulador está em execução.
        </Alert>
      )}

      {!latest.isPending
        && !latest.isError
        && readings.length === 0 && (
          <Alert
            color="blue"
            title="Aguardando dados"
          >
            Nenhuma leitura encontrada.
            As informações aparecerão quando o
            simulador gravar os dados.
          </Alert>
        )}

      <SensorsCards
        readings={readings}
        rpmReadings={rpm.data ?? []}
        onSelect={setSelectedSensor}
      />

      <div className={styles.bottomGrid}>
        <HistoryPanel
          sensorId={chartSensor}
          onSensorChange={setChartSensor}
          minutes={minutes}
          onMinutesChange={setMinutes}
          history={history.data}
          loading={history.isPending}
          error={history.error?.message}
          paused={paused}
        />

        <StatusCard
          readings={readings}
          alerts={alerts.data ?? []}
          loadingAlerts={alerts.isPending}
          alertsError={alerts.error?.message}
          stale={latest.isError || outdated}
          paused={paused}
        />
      </div>

      <CardModal
        reading={selectedReading}
        onClose={() => setSelectedSensor(null)}
      />
    </div>
  );
}