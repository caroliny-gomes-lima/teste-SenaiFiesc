//codigo para exibir medidor de valor de leitura dos sensores do sistema de telemetria industrial

import { arc } from "d3";
import { formatNumber } from "../../../utils/readings";

import styles from "../styles/dashboard.module.css";

interface GaugeProps {
  value: number;
  minimum: number;
  maximum: number;
  threshold?: number;
  thresholdColor?: string;
  unit: string;
  color: string;
}

export default function Gauge({
  value,
  minimum,
  maximum,
  threshold,
  thresholdColor = "var(--mantine-color-yellow-6)",
  unit,
  color,
}: GaugeProps) {
  const ratio = Math.max(
    0,
    Math.min(
      1,
      (value - minimum) / (maximum - minimum),
    ),
  );

  const shape = arc<null>()
    .innerRadius(66)
    .outerRadius(78)
    .cornerRadius(5)
    .startAngle(-Math.PI / 2);

  const track = shape.endAngle(Math.PI / 2)(null);

  const currentAngle =
    -Math.PI / 2 + ratio * Math.PI;

  const progress = shape.endAngle(currentAngle)(null);

  const angle = threshold === undefined
    ? null
    : -Math.PI / 2
      + (
        (threshold - minimum)
        / (maximum - minimum)
      ) * Math.PI;

  const risk = angle === null
    ? null
    : arc<null>()
      .innerRadius(66)
      .outerRadius(78)
      .startAngle(angle)
      .endAngle(Math.PI / 2)(null);

  return (
    <svg
      className={styles.gauge}
      viewBox="0 0 200 138"
      role="img"
      aria-label={`${formatNumber(value)} ${unit}. Escala de ${minimum} a ${maximum}.`}
    >
      <g transform="translate(100, 96)">
        <path
          d={track ?? undefined}
          fill="var(--ft-border)"
        />

        {risk && (
          <path
            d={risk}
            fill={thresholdColor}
            opacity={0.28}
          />
        )}

        <path
          d={progress ?? undefined}
          fill={color}
        />

        {ratio > 0 && (
          <circle
            cx={Math.sin(currentAngle) * 72}
            cy={-Math.cos(currentAngle) * 72}
            r={3}
            fill="var(--ft-text)"
          />
        )}

        {angle !== null && (
          <line
            x1={Math.sin(angle) * 63}
            y1={-Math.cos(angle) * 63}
            x2={Math.sin(angle) * 83}
            y2={-Math.cos(angle) * 83}
            stroke={thresholdColor}
            strokeWidth={2}
          />
        )}
      </g>

      <text
        x="100"
        y="83"
        textAnchor="middle"
        className={styles.gaugeValue}
      >
        {formatNumber(value)}
      </text>

      <text
        x="100"
        y="105"
        textAnchor="middle"
        className={styles.svgLabel}
      >
        {unit}
      </text>

      <text
        x="16"
        y="128"
        className={styles.svgLabel}
      >
        {formatNumber(minimum, 0)}
      </text>

      <text
        x="184"
        y="128"
        textAnchor="end"
        className={styles.svgLabel}
      >
        {formatNumber(maximum, 0)}
      </text>
    </svg>
  );
}