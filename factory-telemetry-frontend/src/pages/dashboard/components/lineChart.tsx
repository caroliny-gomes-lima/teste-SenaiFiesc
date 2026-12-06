import {
  useId,
  useRef,
  useState,
} from 'react';

import type {
  PointerEvent,
} from 'react';

import {
  useResizeObserver,
} from '@mantine/hooks';

import {
  area,
  bisector,
  curveMonotoneX,
  line,
  pointer,
  scaleLinear,
  scaleTime,
} from 'd3';

import {
  formatNumber,
  formatTimestamp,
} from '../../../utils/readings';

import type {
  ChartSensor,
  HistoryData,
} from '../types/dashboardTypes';

import styles from '../styles/dashboard.module.css';

interface Point {
  time: Date;
  values: number[];
}

interface LineChartProps {
  history?: HistoryData;
  sensorId: ChartSensor;
}

export default function LineChart({
  history,
  sensorId,
}: LineChartProps) {
  const [containerRef, rect] =
    useResizeObserver<HTMLDivElement>();

  const svgRef = useRef<SVGSVGElement>(null);

  const [hoverTime, setHoverTime] =
    useState<number | null>(null);

  const gradientId = useId().replace(/:/g, '');

  const points: Point[] = (
    history?.readings ?? []
  ).flatMap((reading) => {
    const values =
      typeof reading.value === 'number'
        ? [reading.value]
        : Array.isArray(reading.value)
          ? reading.value.slice(0, 3)
          : [];

    const time = new Date(reading.timestamp);

    const valid =
      reading.sensor_id === sensorId
      && values.length === (
        sensorId === 'S01' ? 1 : 3
      )
      && values.every(Number.isFinite)
      && Number.isFinite(time.getTime());

    return valid ? [{ time, values }] : [];
  }).sort(
    (a, b) =>
      a.time.getTime() - b.time.getTime(),
  );

  if (!history || points.length === 0) {
    return (
      <div
        ref={containerRef}
        className={styles.chartEmpty}
      >
        Sem leituras neste período.
      </div>
    );
  }

  const width = Math.max(
    260,
    rect.width || 700,
  );

  const height = 270;

  const margin = {
    left: 42,
    right: 18,
    top: 18,
    bottom: 34,
  };

  const x = scaleTime()
    .domain([
      new Date(history.from),
      new Date(history.to),
    ])
    .range([
      margin.left,
      width - margin.right,
    ]);

  const y = scaleLinear()
    .domain([
      0,
      sensorId === 'S01' ? 1000 : 2,
    ])
    .range([
      height - margin.bottom,
      margin.top,
    ]);

const series = sensorId === "S01"
  ? [
    {
      name: "Temperatura",
      color: "var(--ft-success)",
    },
  ]
  : [
    {
      name: "Eixo X",
      color: "var(--ft-success)",
    },
    {
      name: "Eixo Y",
      color: "var(--ft-accent)",
    },
    {
      name: "Eixo Z",
      color: "#a78bfa",
    },
  ];

  const unit = sensorId === 'S01'
    ? '°C'
    : 'RMS';

  const selectedIndex = hoverTime === null
    ? points.length - 1
    : bisector<Point, Date>(
      (point) => point.time,
    ).center(
      points,
      new Date(hoverTime),
    );

  const selected = points[selectedIndex];

  const fill = area<Point>()
    .x((point) => x(point.time))
    .y0(height - margin.bottom)
    .y1((point) => y(point.values[0]))
    .curve(curveMonotoneX);

  function inspect(
    event: PointerEvent<SVGRectElement>,
  ) {
    if (!svgRef.current) {
      return;
    }

    const [positionX] = pointer(
      event.nativeEvent,
      svgRef.current,
    );

    setHoverTime(
      x.invert(positionX).getTime(),
    );
  }

  return (
    <div
      ref={containerRef}
      className={styles.chart}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className={styles.chartSvg}
        role="img"
        aria-label={`Histórico de ${
          sensorId === 'S01'
            ? 'temperatura'
            : 'vibração'
        }, com ${points.length} leituras.`}
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              offset="0%"
              stopColor="var(--ft-success)"
              stopOpacity="0.2"
            />

            <stop
              offset="100%"
              stopColor="var(--ft-success)"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        {y.ticks(5).map((tick) => (
          <g key={tick}>
            <line
              x1={margin.left}
              x2={width - margin.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="var(--ft-border)"
            />

            <text
              x={margin.left - 8}
              y={y(tick) + 4}
              textAnchor="end"
              className={styles.svgLabel}
            >
              {formatNumber(tick)}
            </text>
          </g>
        ))}

        {x.ticks(
          width < 500 ? 3 : 5,
        ).map((tick) => (
          <text
            key={tick.getTime()}
            x={x(tick)}
            y={height - 8}
            textAnchor="middle"
            className={styles.svgLabel}
          >
            {tick.toLocaleTimeString(
              'pt-BR',
              {
                hour: '2-digit',
                minute: '2-digit',
              },
            )}
          </text>
        ))}

        {sensorId === "S01" && (
  <>
    <rect
      x={margin.left}
      y={margin.top}
      width={width - margin.left - margin.right}
      height={y(850) - margin.top}
      fill="var(--ft-muted)"
      opacity={0.06}
    />

    <path
      d={fill(points) ?? undefined}
      fill={`url(#${gradientId})`}
    />

    <line
      x1={margin.left}
      x2={width - margin.right}
      y1={y(850)}
      y2={y(850)}
      stroke="var(--ft-muted)"
      strokeDasharray="5 5"
    />
  </>
)}

        {series.map((item, index) => (
          <path
            key={item.name}
            d={
              line<Point>()
                .x((point) => x(point.time))
                .y(
                  (point) =>
                    y(point.values[index]),
                )
                .curve(curveMonotoneX)(
                  points,
                ) ?? undefined
            }
            fill="none"
            stroke={item.color}
            strokeWidth={2.5}
          />
        ))}

        <line
          x1={x(selected.time)}
          x2={x(selected.time)}
          y1={margin.top}
          y2={height - margin.bottom}
          stroke="var(--ft-muted)"
          strokeDasharray="3 4"
          opacity={0.5}
        />

        {series.map((item, index) => (
          <circle
            key={item.name}
            cx={x(selected.time)}
            cy={y(selected.values[index])}
            r={4}
            fill={item.color}
            stroke="var(--ft-panel)"
            strokeWidth={2}
          />
        ))}

        <rect
          x={margin.left}
          y={margin.top}
          width={
            width
            - margin.left
            - margin.right
          }
          height={
            height
            - margin.top
            - margin.bottom
          }
          fill="transparent"
          onPointerMove={inspect}
          onPointerDown={inspect}
          onPointerLeave={() =>
            setHoverTime(null)}
        />
      </svg>

      <div
  className={`${styles.inspection} ${
    hoverTime !== null ? styles.inspectionActive : ""
  }`}
>
        <time
          dateTime={selected.time.toISOString()}
        >
          {formatTimestamp(
            selected.time.toISOString(),
          )}
        </time>

        {series.map((item, index) => (
          <span
            key={item.name}
            style={{ color: item.color }}
          >
            {item.name}
            {': '}

            <strong>
              {formatNumber(
                selected.values[index],
                2,
              )}
              {' '}
              {unit}
            </strong>
          </span>
        ))}
      </div>
    </div>
  );
}