import { useMemo, useState } from "react";
import { Loader } from "@mantine/core";

import {
  LuArrowUpDown,
  LuCheck,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuChevronUp,
  LuTriangleAlert,
} from "react-icons/lu";

import type { Reading } from "../../../types/readings.types";
import { ALERT_COLORS, formatReading } from "../../../utils/readings";
import type { SortColumn, TableSort } from "../types/historicTable.types";
import styles from "../styles/historicTable.module.css";
import { sortReadings } from "../../../utils/historyFilters";

interface ReadingsTableProps {
  readings: Reading[];
  loading: boolean;
  unavailable: boolean;
}

const PAGE_SIZE = 10;

export default function ReadingsTable({
  readings,
  loading,
  unavailable,
}: ReadingsTableProps) {
  const [sort, setSort] = useState<TableSort>({
    column: "timestamp",
    direction: "desc",
  });

  const [page, setPage] = useState(1);
  const ordered = useMemo(() => sortReadings(readings, sort), [readings, sort]);
  const pageCount = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);

  const rows = ordered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  if (page > pageCount) {
    setPage(pageCount);
  }

  function changeSort(column: SortColumn) {
    setSort((current) => ({
      column,

      direction:
        current.column === column
          ? current.direction === "asc"
            ? "desc"
            : "asc"
          : column === "sensor"
            ? "asc"
            : "desc",
    }));

    setPage(1);
  }

  function sortHeader(column: SortColumn, label: string) {
    const active = sort.column === column;

    const Icon = !active
      ? LuArrowUpDown
      : sort.direction === "asc"
        ? LuChevronUp
        : LuChevronDown;

    return (
      <th
        scope="col"
        aria-sort={
          active
            ? sort.direction === "asc"
              ? "ascending"
              : "descending"
            : "none"
        }
      >
        <button
          type="button"
          onClick={() => changeSort(column)}
          aria-label={`Ordenar por ${label.toLowerCase()}`}
          title="Ordena as leituras carregadas"
        >
          {label}

          <Icon size={13} aria-hidden="true" />
        </button>
      </th>
    );
  }

  return (
    <>
      <div
        className={styles.tableScroll}
        tabIndex={0}
        role="region"
        aria-label="Tabela de leituras dos sensores"
      >
        <table className={styles.table} aria-busy={loading}>
          <caption className={styles.srOnly}>
            Leituras dos sensores com ordenação e paginação.
          </caption>

          <thead>
            <tr>
              {sortHeader("sensor", "Sensor")}

              <th scope="col">Leitura</th>

              <th scope="col">Unidade</th>

              {sortHeader("timestamp", "Data e hora")}

              {sortHeader("alert", "Estado")}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className={styles.empty}>
                  <Loader size="sm" />

                  <span>Carregando leituras...</span>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className={styles.empty}>
                  {unavailable
                    ? "Não foi possível carregar as leituras."
                    : "Nenhuma leitura encontrada para os filtros aplicados."}
                </td>
              </tr>
            ) : (
              rows.map((reading) => {
                const date = new Date(reading.timestamp);

                const Icon =
                  reading.alert_level === "NORMAL" ? LuCheck : LuTriangleAlert;

                return (
                  <tr key={reading.id}>
                    <td>
                      <div className={styles.sensorCell}>
                        <span className={styles.sensorId}>
                          {reading.sensor_id}
                        </span>

                        <span>{reading.sensor_name}</span>
                      </div>
                    </td>

                    <td className={styles.readingValue}>
                      {formatReading(reading)}
                    </td>

                    <td className={styles.unit}>{reading.unit ?? "—"}</td>

                    <td>
                      <time
                        dateTime={reading.timestamp}
                        className={styles.dateTime}
                      >
                        <span>{date.toLocaleDateString("pt-BR")}</span>

                        <span>{date.toLocaleTimeString("pt-BR")}</span>
                      </time>
                    </td>

                    <td>
                      <span
                        className={styles.alertBadge}
                        style={{
                          color: ALERT_COLORS[reading.alert_level],
                        }}
                      >
                        <Icon size={12} aria-hidden="true" />

                        {reading.alert_level}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <footer className={styles.tableFooter}>
        <span>
          {loading
            ? "Carregando leituras..."
            : ordered.length === 0
              ? "Nenhuma leitura carregada"
              : `Exibindo ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(
                  currentPage * PAGE_SIZE,
                  ordered.length,
                )} de ${ordered.length} leituras carregadas`}
        </span>

        <nav aria-label="Paginação das leituras" className={styles.pagination}>
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => {
              setPage(currentPage - 1);
            }}
            aria-label="Página anterior"
          >
            <LuChevronLeft size={16} aria-hidden="true" />
          </button>

          <span>
            {currentPage} de {pageCount}
          </span>

          <button
            type="button"
            disabled={currentPage === pageCount}
            onClick={() => {
              setPage(currentPage + 1);
            }}
            aria-label="Próxima página"
          >
            <LuChevronRight size={16} aria-hidden="true" />
          </button>
        </nav>
      </footer>
    </>
  );
}
