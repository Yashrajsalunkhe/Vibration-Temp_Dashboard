import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import { motion } from 'framer-motion';
import { formatTimestamp } from '../utils/classification';

const CustomTooltip = ({ active, payload, label, unit, thresholds }) => {
  if (!active || !payload || !payload.length) return null;

  const value = payload[0].value;
  let statusColor = '#34d399';
  let statusLabel = 'Normal';

  if (thresholds) {
    for (const t of thresholds) {
      if (value >= t.value) {
        statusColor = t.color;
        statusLabel = t.label;
      }
    }
  }

  return (
    <div className="bg-surface-900/95 backdrop-blur-xl border border-surface-700/50 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-[11px] text-surface-500 mb-1.5 font-medium">{label}</p>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor }} />
        <span className="text-base font-bold font-mono text-surface-100">
          {typeof value === 'number' ? value.toFixed(unit === '°C' ? 1 : 3) : value}
        </span>
        <span className="text-xs text-surface-500">{unit}</span>
      </div>
      <p className="text-[11px] mt-1" style={{ color: statusColor }}>
        {statusLabel}
      </p>
    </div>
  );
};

const TrendChart = ({ readings, dataKey, title, unit, color, thresholds, referenceAreas }) => {
  const chartData = useMemo(() => {
    return readings.map((r) => ({
      ...r,
      time: formatTimestamp(r.created_at),
    }));
  }, [readings]);

  if (!chartData.length) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="chart-container"
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-surface-300">{title}</h3>
          <span className="text-xs text-surface-600 font-mono">
            Waiting for data...
          </span>
        </div>
        <div className="h-[240px] flex items-center justify-center border border-dashed border-surface-800/60 rounded-lg">
          <p className="text-xs text-surface-600 font-medium tracking-wide">No data available</p>
        </div>
      </motion.div>
    );
  }

  const values = chartData.map((d) => d[dataKey]);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const padding = (maxVal - minVal) * 0.15 || 2;
  const yDomain = [Math.max(0, minVal - padding), maxVal + padding];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="chart-container"
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-surface-300">{title}</h3>
        <span className="text-xs text-surface-600 font-mono">
          Last {chartData.length} readings
        </span>
      </div>

      <div className="h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(148,163,184,0.06)"
              vertical={false}
            />

            {/* Reference areas for threshold zones */}
            {referenceAreas &&
              referenceAreas.map((area, i) => (
                <ReferenceArea
                  key={i}
                  y1={area.y1}
                  y2={area.y2}
                  fill={area.fill}
                  fillOpacity={0.06}
                />
              ))}

            <XAxis
              dataKey="time"
              stroke="rgba(148,163,184,0.2)"
              tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={60}
            />
            <YAxis
              stroke="rgba(148,163,184,0.2)"
              tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'var(--font-mono)' }}
              tickLine={false}
              axisLine={false}
              domain={yDomain}
              tickFormatter={(v) => (unit === '°C' ? `${v.toFixed(0)}°` : v.toFixed(2))}
            />

            <Tooltip
              content={<CustomTooltip unit={unit} thresholds={thresholds} />}
              cursor={{
                stroke: 'rgba(148,163,184,0.15)',
                strokeWidth: 1,
                strokeDasharray: '4 4',
              }}
            />

            {/* Threshold reference lines */}
            {thresholds &&
              thresholds.map((t, i) => (
                <ReferenceLine
                  key={i}
                  y={t.value}
                  stroke={t.color}
                  strokeDasharray="6 4"
                  strokeOpacity={0.4}
                  label={{
                    value: t.label,
                    position: 'right',
                    fill: t.color,
                    fontSize: 10,
                    fontWeight: 600,
                    opacity: 0.6,
                  }}
                />
              ))}

            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={2}
              dot={false}
              activeDot={{
                r: 4,
                stroke: color,
                strokeWidth: 2,
                fill: '#0f172a',
              }}
              animationDuration={600}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default TrendChart;
