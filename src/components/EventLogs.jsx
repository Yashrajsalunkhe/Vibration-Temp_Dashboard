import { motion } from 'framer-motion';
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Thermometer,
  Waves,
  Clock,
} from 'lucide-react';
import { formatFullTimestamp } from '../utils/classification';

const severityConfig = {
  critical: {
    icon: AlertCircle,
    bg: 'bg-critical-500/8',
    border: 'border-critical-500/15',
    iconColor: 'text-critical-400',
    dotColor: 'bg-critical-400',
    label: 'Critical',
    labelColor: 'text-critical-400',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-warning-500/8',
    border: 'border-warning-500/15',
    iconColor: 'text-warning-400',
    dotColor: 'bg-warning-400',
    label: 'Warning',
    labelColor: 'text-warning-400',
  },
  healthy: {
    icon: CheckCircle2,
    bg: 'bg-healthy-500/8',
    border: 'border-healthy-500/15',
    iconColor: 'text-healthy-400',
    dotColor: 'bg-healthy-400',
    label: 'Normal',
    labelColor: 'text-healthy-400',
  },
};

const EventLogs = ({ eventLogs }) => {
  if (!eventLogs || eventLogs.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="card p-6"
      >
        <h3 className="text-sm font-semibold text-surface-300 mb-4">Event Log</h3>
        <div className="flex flex-col items-center justify-center py-12 text-surface-600">
          <CheckCircle2 className="w-8 h-8 mb-3 text-healthy-500/40" />
          <p className="text-sm font-medium">All systems nominal</p>
          <p className="text-xs mt-1 text-surface-700">No alerts recorded</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="card p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-surface-300">Event Log</h3>
        <span className="text-xs text-surface-600 font-mono">{eventLogs.length} events</span>
      </div>

      <div className="space-y-1 max-h-[360px] overflow-y-auto pr-1">
        {eventLogs.slice(0, 30).map((log, index) => {
          const config = severityConfig[log.severity] || severityConfig.healthy;
          const TypeIcon = log.type === 'temperature' ? Thermometer : Waves;

          return (
            <motion.div
              key={log.id}
              initial={index < 3 ? { opacity: 0, x: -8 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index < 3 ? index * 0.05 : 0 }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg ${config.bg} border ${config.border} transition-colors`}
            >
              {/* Severity dot */}
              <div className={`w-1.5 h-1.5 rounded-full ${config.dotColor} shrink-0`} />

              {/* Type icon */}
              <TypeIcon className={`w-3.5 h-3.5 ${config.iconColor} shrink-0`} />

              {/* Message */}
              <p className="text-xs text-surface-400 flex-1 min-w-0 truncate">{log.message}</p>

              {/* Value */}
              <span className="text-[11px] font-mono text-surface-500 shrink-0">{log.value}</span>

              {/* Timestamp */}
              <div className="flex items-center gap-1 text-surface-600 shrink-0">
                <Clock className="w-3 h-3" />
                <span className="text-[11px] font-mono">
                  {formatFullTimestamp(log.timestamp)}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default EventLogs;
