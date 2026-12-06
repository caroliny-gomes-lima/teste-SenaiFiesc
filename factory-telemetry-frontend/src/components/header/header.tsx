import { Burger } from "@mantine/core";
import { Link, useRouterState } from "@tanstack/react-router";
import styles from "./header.module.css";
import { MdFactory } from "react-icons/md";

interface HeaderProps {
  menuOpened: boolean;
  onMenuToggle: () => void;
  connectionState: "checking" | "online" | "offline";
}

const connectionLabels = {
  checking: {
    desktop: "Verificando serviços",
    mobile: "Verificando",
  },
  online: {
    desktop: "Serviços disponíveis",
    mobile: "Online",
  },
  offline: {
    desktop: "Serviços indisponíveis",
    mobile: "Offline",
  },
};

export default function Header({
  menuOpened,
  onMenuToggle,
  connectionState,
}: HeaderProps) {
  const labels = connectionLabels[connectionState];

  const isHistoryPage = useRouterState({
    select: (state) => state.location.pathname.startsWith("/leituras"),
  });

  return (
    <div className={styles.header}>
      <div className={styles.left}>
        <Burger
          opened={menuOpened}
          onClick={onMenuToggle}
          hiddenFrom="sm"
          size="sm"
          className={styles.burger}
          aria-label={menuOpened ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpened}
          aria-controls="mobile-navigation"
        />

        <Link
          to="/"
          className={styles.brand}
          aria-label="Telemetria Industrial — página inicial"
        >
          <MdFactory
            className={styles.factoryIcon}
            size={30}
            aria-hidden="true"
          />

          <span className={styles.wordmark}>
            <strong>TELEMETRIA</strong> INDÚSTRIAL
          </span>
        </Link>

        <span className={styles.subtitle}>
          {isHistoryPage ? "Histórico de leituras" : "Painel de operações"}
        </span>
      </div>

      <div
        className={styles.connection}
        data-state={connectionState}
        role="status"
      >
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.desktopLabel}>{labels.desktop}</span>
        <span className={styles.mobileLabel}>{labels.mobile}</span>
      </div>
    </div>
  );
}
