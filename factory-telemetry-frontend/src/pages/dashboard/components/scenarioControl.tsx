import { Loader } from "@mantine/core";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getSimulation,
  setSimulation,
} from "../../../services/simulation.service";

import styles from "../styles/dashboard.module.css";

const simulationKey = ["simulation"] as const;

const options = [
  {
    value: "normal",
    label: "Operação normal",
  },
  {
    value: "overheat",
    label: "Superaquecimento",
  },
  {
    value: "safety-breach",
    label: "Barreira violada",
  },
  {
    value: "combined",
    label: "Superaquecimento e barreira",
  },
] as const;

interface ScenarioControlProps {
  paused?: boolean;
}

export default function ScenarioControl({
  paused = false,
}: ScenarioControlProps) {
  const queryClient = useQueryClient();

  const changeScenario = useMutation({
    mutationFn: setSimulation,

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: simulationKey,
      });
    },

    onSuccess: (data) => {
      queryClient.setQueryData(
        simulationKey,
        data,
      );
    },

    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: simulationKey,
      });
    },
  });

  const simulation = useQuery({
    queryKey: simulationKey,

    queryFn: ({ signal }) =>
      getSimulation(signal),

    refetchInterval: 2000,

    enabled: !changeScenario.isPending,
  });

  const data = simulation.data;

  const error =
    changeScenario.error?.message
    ?? simulation.error?.message;

  const busy =
    changeScenario.isPending
    || simulation.isPending;

  const waiting = Boolean(
    data?.pending
    && data.simulator_online,
  );

  const applied = Boolean(
    data
    && !data.pending
    && data.simulator_online,
  );

  const disabled =
    paused
    || busy
    || simulation.isError;

  let message = "Consultando cenário...";

  if (paused) {
    message =
      "Retome o painel para alterar o cenário.";
  } else if (changeScenario.isPending) {
    message = "Enviando cenário...";
  } else if (simulation.isPending) {
    message = "Carregando cenário...";
  } else if (simulation.isError) {
    message = "Cenário indisponível.";
  } else if (
    data
    && !data.simulator_online
  ) {
    message =
      "Aguardando o simulador ficar disponível.";
  } else if (data?.pending) {
    message = "Aplicando no simulador...";
  } else if (
    data?.scenario === "overheat"
    || data?.scenario === "combined"
  ) {
    message =
      "Cenário aplicado · aquecimento gradual.";
  } else if (data?.scenario === "normal") {
    message =
      "Cenário aplicado · retorno gradual à operação normal.";
  } else if (applied) {
    message =
      "Cenário aplicado no simulador.";
  }

  return (
    <section
      className={styles.scenarioStrip}
      aria-label="Cenários de simulação"
    >
      <div className={styles.scenarioControls}>
        <label htmlFor="simulation-scenario">
          Experimente a simulação dos cenários
        </label>

        <select
          id="simulation-scenario"
          value={data?.scenario ?? ""}
          disabled={disabled}
          onChange={(event) => {
            const option = options.find(
              (item) =>
                item.value === event.target.value,
            );

            if (option) {
              changeScenario.mutate(option.value);
            }
          }}
        >
          {!data && (
            <option value="" disabled>
              {simulation.isError
                ? "Cenário indisponível"
                : "Carregando cenário..."}
            </option>
          )}

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>

        <span
          role="status"
          className={styles.scenarioStatus}
          data-state={
            error
              ? "error"
              : applied && !paused
                ? "applied"
                : waiting
                  ? "pending"
                  : "idle"
          }
        >
          {(busy || waiting) && !paused ? (
            <Loader
              size={13}
              color="yellow"
            />
          ) : (
            <i aria-hidden="true" />
          )}

          {message}
        </span>
      </div>

      {error && (
        <p
          role="alert"
          className={styles.scenarioError}
        >
          {error}
        </p>
      )}
    </section>
  );
}