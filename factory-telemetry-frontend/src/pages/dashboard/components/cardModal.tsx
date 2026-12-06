import { Modal } from "@mantine/core";
import { Link } from "@tanstack/react-router";

import {
  ALERT_COLORS,
  formatReading,
  formatTimestamp,
} from "../../../utils/readings";

import { SENSORS } from "../sensors";
import styles from "../styles/dashboard.module.css";
import type { Reading } from "../../../types/readings.types";

interface CardModalProps {
  reading: Reading | null;
  onClose: () => void;
}

export default function CardModal({ reading, onClose }: CardModalProps) {
  return (
    <Modal
      opened={reading !== null}
      onClose={onClose}
      title={
        reading
          ? `${reading.sensor_id} · ${reading.sensor_name}`
          : "Detalhes do sensor"
      }
      centered
      size="md"
      closeButtonProps={{
        "aria-label": "Fechar detalhes do sensor",
      }}
      classNames={{
        content: styles.modalContent,
        header: styles.modalHeader,
      }}
    >
      {reading && (
        <div className={styles.modalBody}>
          <span
            className={styles.alertBadge}
            style={{
              color: ALERT_COLORS[reading.alert_level],
            }}
          >
            {reading.alert_level}
          </span>

          <p className={styles.modalValue}>
            {formatReading(reading)} <small>{reading.unit}</small>
          </p>

          <dl className={styles.conditions}>
            <div>
              <dt>Última leitura</dt>

              <dd>{formatTimestamp(reading.timestamp)}</dd>
            </div>

            <div>
              <dt>Unidade</dt>

              <dd>{reading.unit ?? "Não se aplica"}</dd>
            </div>
          </dl>

          <p className={styles.rule}>{SENSORS[reading.sensor_id].rule}</p>

          <Link
            to="/leituras"
            search={{
              sensor_id: reading.sensor_id,
            }}
            onClick={onClose}
            className={styles.historyLink}
          >
            Ver leituras deste sensor
          </Link>
        </div>
      )}
    </Modal>
  );
}
