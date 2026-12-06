import { useForm, useWatch } from "react-hook-form";
import { LuFilter } from "react-icons/lu";

import type {
  HistoryFormValues,
  HistorySearch,
} from "../types/historicTable.types";

import styles from "../styles/historicTable.module.css";
import {
  LIMIT_OPTIONS,
  toHistoryForm,
  toHistorySearch,
} from "../../../utils/historyFilters";

interface TableFiltersProps {
  search: HistorySearch;
  onApply: (search: HistorySearch) => void;
  onClear: () => void;
}

export default function TableFilters({
  search,
  onApply,
  onClear,
}: TableFiltersProps) {
  const {
    register,
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm<HistoryFormValues>({
    values: toHistoryForm(search),
  });

  const custom =
    useWatch({
      control,
      name: "period",
    }) === "custom";

  return (
    <form
      className={styles.filters}
      noValidate
      onSubmit={handleSubmit((values) => {
        onApply(toHistorySearch(values));
      })}
    >
      <label className={styles.field}>
        Sensor
        <select {...register("sensorId")}>
          <option value="">Todos os sensores</option>
          <option value="S01">S01 · Temperatura</option>
          <option value="S02">S02 · Pressão</option>
          <option value="S03">S03 · Vibração</option>
          <option value="S04">S04 · Status da máquina</option>
          <option value="S06">S06 · Barreira de segurança</option>
          <option value="S09">S09 · Rotação</option>
        </select>
      </label>

      <label className={styles.field}>
        Período
        <select {...register("period")}>
          <option value="5">Últimos 5 minutos</option>
          <option value="15">Últimos 15 minutos</option>
          <option value="30">Últimos 30 minutos</option>
          <option value="custom">Personalizado</option>
        </select>
      </label>

      <label className={styles.field}>
        Nível de alerta
        <select {...register("alertLevel")}>
          <option value="">Todos os níveis</option>
          <option value="NORMAL">Normal</option>
          <option value="ATENÇÃO">Atenção</option>
          <option value="CRÍTICO">Crítico</option>
        </select>
      </label>

      <label className={styles.field}>
        Limite
        <select {...register("limit")}>
          {LIMIT_OPTIONS.map((limit) => (
            <option key={limit} value={limit}>
              {limit} leituras
            </option>
          ))}
        </select>
      </label>

      <div className={styles.actions}>
        <button type="submit" className={styles.applyButton}>
          <LuFilter size={15} aria-hidden="true" />
          Aplicar
        </button>

        <button
          type="button"
          className={styles.clearButton}
          onClick={() => {
            reset(toHistoryForm({}));
            onClear();
          }}
        >
          Limpar
        </button>
      </div>

      {custom && (
        <div className={styles.customDates}>
          <label className={styles.field}>
            De
            <input
              type="datetime-local"
              step="1"
              aria-invalid={Boolean(errors.from)}
              {...register("from", {
                validate: (value) =>
                  getValues("period") !== "custom" ||
                  (Boolean(value) && Number.isFinite(Date.parse(value))) ||
                  "Informe uma data inicial válida.",
              })}
            />
            {errors.from && (
              <span className={styles.fieldError} role="alert">
                {errors.from.message}
              </span>
            )}
          </label>

          <label className={styles.field}>
            Até
            <input
              type="datetime-local"
              step="1"
              aria-invalid={Boolean(errors.to)}
              {...register("to", {
                validate: (value) => {
                  if (getValues("period") !== "custom") {
                    return true;
                  }

                  if (!value || !Number.isFinite(Date.parse(value))) {
                    return "Informe uma data final válida.";
                  }

                  return (
                    Date.parse(value) >= Date.parse(getValues("from")) ||
                    "A data final deve ser igual ou posterior à inicial."
                  );
                },
              })}
            />
            {errors.to && (
              <span className={styles.fieldError} role="alert">
                {errors.to.message}
              </span>
            )}
          </label>

          <p className={styles.dateHint}>
            Informe o intervalo no seu horário local.
          </p>
        </div>
      )}
    </form>
  );
}
