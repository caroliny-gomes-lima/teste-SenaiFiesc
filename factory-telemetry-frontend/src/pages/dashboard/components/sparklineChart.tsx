import { useId } from "react";
import {
  area,
  curveMonotoneX,
  line,
  scaleLinear,
  scaleTime,
} from "d3";

import type {
  Reading,
} from "../../../types/readings.types";

import styles from "../styles/dashboard.module.css";

interface SparklineProps {
  readings: Reading[];
  color: string;
}

export default function Sparkline({
  readings,
  color,
}: SparklineProps) {
  const id = useId().replace(/:/g, "");

  const points = readings
    .flatMap((reading) => {
      const time = new Date(reading.timestamp);

      const valid =
        reading.sensor_id === "S09"
        && typeof reading.value === "number"
        && Number.isFinite(reading.value)
        && Number.isFinite(time.getTime());

      return valid
        ? [{ time, value: reading.value as number }]
        : [];
    })
    .sort(
      (a, b) =>
        a.time.getTime() - b.time.getTime(),
    );

  if (points.length === 0) {
    return (
      <span className={styles.sparklineEmpty}>
        Sem histórico de rotação
      </span>
    );
  }

  const first = points[0];
  const last = points[points.length - 1];
  const values = points.map((point) => point.value);

  const padding = Math.max(
    20,
    (Math.max(...values) - Math.min(...values)) * 0.2,
  );

  const x = scaleTime()
    .domain([
      first.time,
      last.time.getTime() === first.time.getTime()
        ? new Date(last.time.getTime() + 1000)
        : last.time,
    ])
    .range([2, 198]);

  const y = scaleLinear()
    .domain([
      Math.max(0, Math.min(...values) - padding),
      Math.max(...values) + padding,
    ])
    .range([43, 5]);

  const trace = line<(typeof points)[number]>()
    .x((point) => x(point.time))
    .y((point) => y(point.value))
    .curve(curveMonotoneX);

  const fill = area<(typeof points)[number]>()
    .x((point) => x(point.time))
    .y0(47)
    .y1((point) => y(point.value))
    .curve(curveMonotoneX);

  return (
    <svg
      className={styles.sparkline}
      viewBox="0 0 200 48"
      role="img"
      aria-label="Últimas leituras de rotação"
    >
      <defs>
        <linearGradient
          id={id}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor={color}
            stopOpacity={0.15}
          />
          <stop
            offset="100%"
            stopColor={color}
            stopOpacity={0.02}
          />
        </linearGradient>
      </defs>

      <path
        d={fill(points) ?? undefined}
        fill={`url(#${id})`}
      />

      <path
        d={trace(points) ?? undefined}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />

      {points.length === 1 && (
        <circle
          cx={x(last.time)}
          cy={y(last.value)}
          r={2}
          fill={color}
        />
      )}
    </svg>
  );
}