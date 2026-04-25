import { motion } from 'framer-motion';
import { Waves, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { classifyVibration, formatTimestamp } from '../utils/classification';

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const VibrationCard = ({ currentReading, readings }) => {
  if (!currentReading) {
    return (
      <div className="card p-6 border-surface-800/60 bg-surface-900/50 flex flex-col justify-center items-center h-48">
        <Waves className="w-8 h-8 text-surface-600 mb-2" />
        <p className="text-sm font-medium text-surface-500">Waiting for data...</p>
      </div>
    );
  }

  const rms = toNumber(currentReading.vibration_rms ?? currentReading.vibration);
  const safeRms = rms ?? 0;
  const classification = classifyVibration(safeRms);

  // Calculate trend
  const recentReadings = readings
    .map((r) => toNumber(r.vibration_rms ?? r.vibration))
    .filter((value) => value !== null)
    .slice(-5);
  let trend = 'stable';
  if (recentReadings.length >= 3) {
    const first = recentReadings[0];
    const last = recentReadings[recentReadings.length - 1];
    const diff = last - first;
    if (diff > 0.05) trend = 'rising';
    else if (diff < -0.05) trend = 'falling';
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
    warning: {
      border: 'border-warning-500/20',
      glow: 'glow-warning',
      iconBg: 'bg-warning-500/10',
      iconColor: 'text-warning-400',
      valueColor: 'text-warning-400',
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

  // Segmented progress for the three zones
  const zones = [
    { label: 'Healthy', max: 0.6, color: 'bg-healthy-500/60' },
    { label: 'Misalign', max: 0.85, color: 'bg-warning-500/60' },
    { label: 'Failure', max: 1.2, color: 'bg-critical-500/60' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={`card p-6 ${style.border} ${style.glow}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${style.iconBg} flex items-center justify-center`}>
            <Waves className={`w-5 h-5 ${style.iconColor}`} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-surface-200 tracking-wide uppercase">
              Vibration
            </h3>
            <p className="text-xs text-surface-500 mt-0.5">RMS acceleration</p>
          </div>
        </div>
        <span className={`status-badge status-${classification.color}`}>
          {classification.label}
        </span>
      </div>

      {/* Value */}
      <div className="flex items-end gap-2 mb-4">
        <motion.span
          key={safeRms}
          initial={{ opacity: 0.6, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`text-4xl font-bold tracking-tight font-mono ${style.valueColor}`}
        >
          {rms === null ? '--' : rms.toFixed(3)}
        </motion.span>
        <span className="text-lg text-surface-500 mb-1">g</span>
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

      {/* Zone indicator */}
      <div className="mt-4">
        <div className="flex gap-1 mb-1.5">
          {zones.map((zone) => (
            <div key={zone.label} className="flex-1 text-center">
              <span className="text-[10px] text-surface-600">{zone.label}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-1 h-1.5 relative">
          <div className="flex-1 bg-healthy-500/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-healthy-500/60 rounded-full"
              style={{ width: safeRms < 0.6 ? `${(safeRms / 0.6) * 100}%` : '100%' }}
            />
          </div>
          <div className="flex-1 bg-warning-500/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-warning-500/60 rounded-full"
              style={{
                width: safeRms > 0.6 ? `${Math.min(((safeRms - 0.6) / 0.25) * 100, 100)}%` : '0%',
              }}
            />
          </div>
          <div className="flex-1 bg-critical-500/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-critical-500/60 rounded-full"
              style={{
                width: safeRms > 0.85 ? `${Math.min(((safeRms - 0.85) / 0.35) * 100, 100)}%` : '0%',
              }}
            />
          </div>
        </div>
        <div className="flex gap-1 mt-1">
          <div className="flex-1 text-center">
            <span className="text-[10px] text-surface-600">&lt;0.6</span>
          </div>
          <div className="flex-1 text-center">
            <span className="text-[10px] text-surface-600">0.6–0.85</span>
          </div>
          <div className="flex-1 text-center">
            <span className="text-[10px] text-surface-600">&gt;0.85</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default VibrationCard;
