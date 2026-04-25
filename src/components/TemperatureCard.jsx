import { motion } from 'framer-motion';
import { Thermometer, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { classifyTemperature, formatTimestamp } from '../utils/classification';

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const TemperatureCard = ({ currentReading, readings }) => {
  if (!currentReading) {
    return (
      <div className="card p-6 border-surface-800/60 bg-surface-900/50 flex flex-col justify-center items-center h-48">
        <Thermometer className="w-8 h-8 text-surface-600 mb-2" />
        <p className="text-sm font-medium text-surface-500">Waiting for data...</p>
      </div>
    );
  }

  const temp = toNumber(currentReading.temperature);
  const safeTemp = temp ?? 0;
  const classification = classifyTemperature(safeTemp);

  // Calculate trend
  const recentReadings = readings
    .map((r) => toNumber(r.temperature))
    .filter((value) => value !== null)
    .slice(-5);
  let trend = 'stable';
  if (recentReadings.length >= 3) {
    const first = recentReadings[0];
    const last = recentReadings[recentReadings.length - 1];
    const diff = last - first;
    if (diff > 1) trend = 'rising';
    else if (diff < -1) trend = 'falling';
  }

  const TrendIcon = trend === 'rising' ? TrendingUp : trend === 'falling' ? TrendingDown : Minus;

  const statusStyles = {
    healthy: {
      border: 'border-healthy-500/20',
      glow: 'glow-healthy',
      iconBg: 'bg-healthy-500/10',
      iconColor: 'text-healthy-400',
      valueColor: 'text-healthy-400',
    },
    critical: {
      border: 'border-critical-500/20',
      glow: 'glow-critical',
      iconBg: 'bg-critical-500/10',
      iconColor: 'text-critical-400',
      valueColor: 'text-critical-400',
    },
  };

  const style = statusStyles[classification.color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`card p-6 ${style.border} ${style.glow}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${style.iconBg} flex items-center justify-center`}>
            <Thermometer className={`w-5 h-5 ${style.iconColor}`} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-surface-200 tracking-wide uppercase">
              Temperature
            </h3>
            <p className="text-xs text-surface-500 mt-0.5">Gearbox housing</p>
          </div>
        </div>
        <span className={`status-badge status-${classification.color}`}>
          {classification.label}
        </span>
      </div>

      {/* Value */}
      <div className="flex items-end gap-2 mb-4">
        <motion.span
          key={safeTemp}
          initial={{ opacity: 0.6, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`text-4xl font-bold tracking-tight font-mono ${style.valueColor}`}
        >
          {temp === null ? '--' : temp.toFixed(1)}
        </motion.span>
        <span className="text-lg text-surface-500 mb-1">°C</span>
      </div>

      {/* Footer: Trend + Last Updated */}
      <div className="flex items-center justify-between pt-4 border-t border-surface-800/60">
        <div className="flex items-center gap-1.5 text-xs text-surface-500">
          <TrendIcon className="w-3.5 h-3.5" />
          <span className="capitalize">{trend}</span>
        </div>
        <span className="text-xs text-surface-600">
          {formatTimestamp(currentReading.created_at)}
        </span>
      </div>

      {/* Threshold bar */}
      <div className="mt-4">
        <div className="flex justify-between text-[10px] text-surface-600 mb-1.5">
          <span>0°C</span>
          <span>40°C threshold</span>
          <span>55°C</span>
        </div>
        <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden relative">
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-healthy-500/60"
            style={{ width: `${(40 / 55) * 100}%` }}
          />
          <div
            className="absolute top-0 h-full rounded-full bg-critical-500/60"
            style={{ left: `${(40 / 55) * 100}%`, width: `${(15 / 55) * 100}%` }}
          />
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-md border-2 border-surface-900"
            animate={{ left: `${Math.min((safeTemp / 55) * 100, 100)}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{ marginLeft: '-5px' }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default TemperatureCard;
