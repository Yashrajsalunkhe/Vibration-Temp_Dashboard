import { motion } from 'framer-motion';
import { Activity, Wifi, WifiOff, Monitor, Clock3 } from 'lucide-react';

const Header = ({ isConnected, isDemoMode, lastUpdatedAt }) => {
  return (
    <header className="border-b border-surface-800/60 bg-surface-950/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-[1440px] mx-auto px-6 py-4 flex items-center justify-between">
        {/* Left: Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/20">
              <Activity className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-surface-950 flex items-center justify-center">
              <div
                className={`w-2 h-2 rounded-full pulse-dot ${
                  isConnected ? 'bg-healthy-400' : isDemoMode ? 'bg-warning-400' : 'bg-critical-400'
                }`}
              />
            </div>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-surface-50 tracking-tight leading-none">
              Smart Gearbox Monitor
            </h1>
            <p className="text-xs text-surface-500 mt-0.5 font-medium">
              Industrial IoT Dashboard
            </p>
          </div>
        </div>

        {/* Right: Connection Status */}
        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          {lastUpdatedAt && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-900/60 border border-surface-800/70">
              <Clock3 className="w-3.5 h-3.5 text-surface-500" />
              <span className="text-xs font-mono text-surface-400">
                {new Date(lastUpdatedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>
          )}

          {isDemoMode && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-warning-500/10 border border-warning-500/20">
              <Monitor className="w-3.5 h-3.5 text-warning-400" />
              <span className="text-xs font-medium text-warning-400">Demo Mode</span>
            </div>
          )}

          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
              isConnected
                ? 'bg-healthy-500/10 border border-healthy-500/20'
                : 'bg-surface-800/60 border border-surface-700/40'
            }`}
          >
            {isConnected ? (
              <Wifi className="w-3.5 h-3.5 text-healthy-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-surface-500" />
            )}
            <span
              className={`text-xs font-medium ${
                isConnected ? 'text-healthy-400' : 'text-surface-500'
              }`}
            >
              {isConnected ? 'Connected' : lastUpdatedAt ? 'Offline (stale)' : 'Offline'}
            </span>
          </div>
        </motion.div>
      </div>
    </header>
  );
};

export default Header;
