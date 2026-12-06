import { Loader, Tabs } from "@mantine/core";
import { LuMousePointer2 } from "react-icons/lu";

import type {
  ChartSensor,
  HistoryData,
} from "../types/dashboardTypes";

import LineChart from "./lineChart";
import styles from "../styles/dashboard.module.css";

interface HistoryPanelProps {
  sensorId: ChartSensor;
  onSensorChange: (sensorId: ChartSensor) => void;
  minutes: number;
  onMinutesChange: (minutes: number) => void;
  history?: HistoryData;
  loading: boolean;
  error?: string;
  paused: boolean;
}

function HistoryView({
  sensorId,
  history,
  loading,
  error,
  paused,
}: Pick<
  HistoryPanelProps,
  "sensorId" | "history" | "loading" | "error" | "paused"
>) {
  return (
    <div className={styles.plotArea}>
      {error && (
        <p className={styles.error} role="alert">
          {error}
          {" "}
          {history && "Exibindo a última consulta disponível."}
        </p>
      )}

      {loading ? (
        <div className={styles.chartEmpty}>
          {paused ? (
            "Retome a atualização para carregar o histórico."
          ) : (
            <>
              <Loader size="sm" />
              Carregando histórico...
            </>
          )}
        </div>
      ) : (
        <LineChart
          sensorId={sensorId}
          history={history}
        />
      )}
    </div>
  );
}

export default function HistoryPanel({
  sensorId,
  onSensorChange,
  minutes,
  onMinutesChange,
  history,
  loading,
  error,
  paused,
}: HistoryPanelProps) {
  const temperature = sensorId === "S01";

  const clock = (value: string) =>
    new Date(value).toLocaleTimeString(
      "pt-BR",
      {
        hour: "2-digit",
        minute: "2-digit",
      },
    );

  return (
    <section
      className={`${styles.panel} ${styles.historyPanel}`}
    >
      <header className={styles.historyHeader}>
        <div>
          <h2 className={styles.panelTitle}>
            Histórico de {temperature ? "temperatura" : "vibração"}
          </h2>

          <p className={styles.muted}>
            {temperature
              ? "S01 · Temperatura em °C"
              : "S03 · Vibração em RMS"}
          </p>
        </div>

        <select
          aria-label="Período do gráfico"
          value={minutes}
          disabled={paused}
          onChange={(event) =>
            onMinutesChange(Number(event.target.value))}
        >
          <option value={5}>Últimos 5 minutos</option>
          <option value={15}>Últimos 15 minutos</option>
          <option value={30}>Últimos 30 minutos</option>
        </select>
      </header>

      <Tabs
        value={sensorId}
        onChange={(value) =>
          onSensorChange(value === "S03" ? "S03" : "S01")}
        keepMounted={false}
        classNames={{
          list: styles.tabsList,
          tab: styles.tab,
        }}
      >
        <div className={styles.historyToolbar}>
          <Tabs.List aria-label="Sensor do gráfico">
            <Tabs.Tab value="S01" disabled={paused}>
              Temperatura
            </Tabs.Tab>

            <Tabs.Tab value="S03" disabled={paused}>
              Vibração
            </Tabs.Tab>
          </Tabs.List>

          <div className={styles.chartLegend}>
            {temperature ? (
              <>
                <span>
                  <i className={styles.legendTemperature} />
                  Temperatura
                </span>

                <span>
                  <i className={styles.legendThreshold} />
                  Limite 850 °C
                </span>
              </>
            ) : (
              ["X", "Y", "Z"].map((axis) => (
                <span key={axis}>
                  <i className={styles[`legend${axis}`]} />
                  Eixo {axis}
                </span>
              ))
            )}
          </div>
        </div>

        <Tabs.Panel value="S01">
          <HistoryView
            sensorId="S01"
            history={history}
            loading={loading}
            error={error}
            paused={paused}
          />
        </Tabs.Panel>

        <Tabs.Panel value="S03">
          <HistoryView
            sensorId="S03"
            history={history}
            loading={loading}
            error={error}
            paused={paused}
          />
        </Tabs.Panel>
      </Tabs>

      <footer className={styles.chartFooter}>
        <span>
          <LuMousePointer2 size={13} aria-hidden="true" />
          Passe o cursor para inspecionar as leituras
        </span>

        <span>
          {history
            ? `${clock(history.from)} — ${clock(history.to)} · ${history.readings.length} leituras`
            : "Sem histórico"}

          {history?.readings.length === 1000
            && " (mais recentes)"}
        </span>
      </footer>
    </section>
  );
}