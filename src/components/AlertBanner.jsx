import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, AlertCircle, X } from 'lucide-react';
import { getAlerts } from '../utils/classification';

const AlertBanner = ({ currentReading, onDismiss }) => {
  if (!currentReading) return null;

  const alerts = getAlerts(currentReading.temperature, currentReading.vibration_rms);

  if (alerts.length === 0) return null;

  // Get highest severity
  const hasCritical = alerts.some((a) => a.severity === 'critical');

  const bgClass = hasCritical
    ? 'bg-critical-500/8 border-critical-500/20'
    : 'bg-warning-500/8 border-warning-500/20';

  const iconColor = hasCritical ? 'text-critical-400' : 'text-warning-400';
  const Icon = hasCritical ? AlertCircle : AlertTriangle;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.3 }}
        className={`rounded-xl border ${bgClass} overflow-hidden`}
      >
        <div className="px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5">
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <h4
                className={`text-sm font-semibold ${
                  hasCritical ? 'text-critical-400' : 'text-warning-400'
                }`}
              >
                {hasCritical ? 'Critical Alert' : 'Warning'}
              </h4>
              <div className="mt-1.5 space-y-1">
                {alerts.map((alert, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        alert.severity === 'critical' ? 'bg-critical-400' : 'bg-warning-400'
                      }`}
                    />
                    <p className="text-xs text-surface-400">
                      {alert.message}{' '}
                      <span className="text-surface-600 font-mono">({alert.value})</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AlertBanner;
