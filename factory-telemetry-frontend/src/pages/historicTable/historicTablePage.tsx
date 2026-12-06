import { useState } from "react";
import { Alert, Loader } from "@mantine/core";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { LuFilter, LuPause, LuPlay } from "react-icons/lu";
import ScenarioControl from "../../components/scenario/scenarioControl";
import TableFilters from "./components/tableFilters";
import ReadingsTable from "./components/table";
import { useReadings } from "./hooks/useReadings";
import type { HistorySearch } from "./types/historicTable.types";
import styles from "./styles/historicTable.module.css";
import { validateHistorySearch } from "../../utils/historyFilters";

export default function HistoricTablePage() {
  const search = useSearch({
    from: "/leituras",
  });

  const navigate = useNavigate({
    from: "/leituras",
  });

  const [paused, setPaused] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const query = useReadings(search, paused);
  const readings = query.data ?? [];
  const live = !paused && !query.isPending && !query.isError;

  const status = paused
    ? "Pausado"
    : query.isError
      ? "Reconectando"
      : query.isPending
        ? "Carregando"
        : "Ao vivo";

  function applyFilters(next: HistorySearch) {
    setResetToken((value) => value + 1);

    if (JSON.stringify(next) === JSON.stringify(search)) {
      void query.refetch();
    } else {
      void navigate({
        to: "/leituras",
        search: next,
      });
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.pageHeading}>
        <div>
          <p className={styles.eyebrow}>Consulta de dados</p>

          <h1>Histórico de leituras</h1>

          <p className={styles.subtitle}>
            Consulte e filtre os dados registrados pelos sensores.
          </p>
        </div>

        <div className={styles.liveControls}>
          <div className={styles.updateInfo} data-live={live}>
            <span className={styles.liveLabel}>
              <i aria-hidden="true" />

              {status}
            </span>

            <span>
              Atualizado às{" "}
              {query.dataUpdatedAt
                ? new Date(query.dataUpdatedAt).toLocaleTimeString("pt-BR")
                : "—"}
            </span>
          </div>

          <button
            type="button"
            className={styles.pauseButton}
            onClick={() => {
              setPaused(!paused);
            }}
            aria-pressed={paused}
            title={
              paused
                ? "Retomar atualização automática"
                : "Pausar atualização automática"
            }
          >
            {paused ? (
              <LuPlay size={14} aria-hidden="true" />
            ) : (
              <LuPause size={14} aria-hidden="true" />
            )}

            {paused ? "Retomar" : "Pausar"}
          </button>

          {query.isPending && (
            <Loader size="sm" aria-label="Carregando histórico" />
          )}
        </div>
      </header>

      <ScenarioControl paused={paused} />

      {query.isError && (
        <Alert
          color="red"
          title="Falha na atualização do histórico"
          role="alert"
        >
          {query.error.message}

          {readings.length > 0 &&
            " Exibindo as últimas leituras recebidas para estes filtros."}
        </Alert>
      )}

      <section className={styles.panel} aria-labelledby="readings-title">
        <div className={styles.panelHeading}>
          <div className={styles.headingGroup}>
            <h2 id="readings-title">Leituras dos sensores</h2>

            <span className={styles.countBadge}>
              {query.isPending
                ? "Carregando..."
                : `${readings.length} leituras`}
            </span>
          </div>

          <span className={styles.filterNote}>
            <LuFilter size={13} aria-hidden="true" />
            Filtros aplicados somente à tabela
          </span>
        </div>

        <TableFilters
          search={search}
          onApply={applyFilters}
          onClear={() => {
            applyFilters(validateHistorySearch({}));
          }}
        />

        <ReadingsTable
          key={`${JSON.stringify(search)}:${resetToken}`}
          readings={readings}
          loading={query.isPending}
          unavailable={query.isError}
        />
      </section>
    </div>
  );
}
