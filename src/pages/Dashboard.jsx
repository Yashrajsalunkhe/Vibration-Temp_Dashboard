import { useSensorData } from '../hooks/useSensorData';
import Header from '../components/Header';
import TemperatureCard from '../components/TemperatureCard';
import VibrationCard from '../components/VibrationCard';
import TrendChart from '../components/TrendChart';
import AlertBanner from '../components/AlertBanner';
import EventLogs from '../components/EventLogs';
import { getAlerts, formatFullTimestamp } from '../utils/classification';

const Dashboard = () => {
  const {
    readings,
    currentReading,
    isConnected,
    isDemoMode,
    eventLogs,
    lastUpdatedAt,
    isSubscribed,
  } = useSensorData();

  const activeAlertCount = currentReading
    ? getAlerts(currentReading.temperature, currentReading.vibration_rms).length
    : 0;

  return (
    <div className="min-h-screen bg-surface-950">
      <Header isConnected={isConnected} isDemoMode={isDemoMode} lastUpdatedAt={lastUpdatedAt} />

      <main className="max-w-[1440px] mx-auto px-6 py-6">
        {/* Row 1: Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <TemperatureCard currentReading={currentReading} readings={readings} />
          <VibrationCard currentReading={currentReading} readings={readings} />
        </div>

        {/* Row 2: Trend Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          <TrendChart
            readings={readings}
            dataKey="temperature"
            title="Temperature Trend"
            unit="°C"
            color="#3b82f6"
            thresholds={[
              { value: 40, label: 'Overheat', color: '#ef4444' },
            ]}
            referenceAreas={[
              { y1: 0, y2: 40, fill: '#10b981' },
              { y1: 40, y2: 60, fill: '#ef4444' },
            ]}
          />
          <TrendChart
            readings={readings}
            dataKey="vibration_rms"
            title="Vibration Trend"
            unit="g"
            color="#8b5cf6"
            thresholds={[
              { value: 0.6, label: 'Misalign', color: '#f59e0b' },
              { value: 0.85, label: 'Failure', color: '#ef4444' },
            ]}
            referenceAreas={[
              { y1: 0, y2: 0.6, fill: '#10b981' },
              { y1: 0.6, y2: 0.85, fill: '#f59e0b' },
              { y1: 0.85, y2: 1.5, fill: '#ef4444' },
            ]}
          />
        </div>

        {/* Row 3: Alert Banner + Event Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-1 space-y-5">
            <AlertBanner currentReading={currentReading} />

            {/* System Summary Card */}
            <div className="card p-6">
              <h3 className="text-sm font-semibold text-surface-300 mb-4">System Overview</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-surface-500">Data Points</span>
                  <span className="text-xs font-mono text-surface-300">{readings.length}</span>
                </div>
                <div className="h-px bg-surface-800/60" />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-surface-500">Refresh Rate</span>
                  <span className="text-xs font-mono text-surface-300">5s status tick</span>
                </div>
                <div className="h-px bg-surface-800/60" />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-surface-500">Last Update</span>
                  <span className="text-xs font-mono text-surface-300">
                    {lastUpdatedAt ? formatFullTimestamp(lastUpdatedAt) : 'No data'}
                  </span>
                </div>
                <div className="h-px bg-surface-800/60" />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-surface-500">Mode</span>
                  <span className="text-xs font-mono text-surface-300">
                    {isDemoMode ? 'Simulation' : 'Live'}
                  </span>
                </div>
                <div className="h-px bg-surface-800/60" />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-surface-500">Realtime Stream</span>
                  <span className={`text-xs font-mono ${isSubscribed ? 'text-healthy-400' : 'text-warning-400'}`}>
                    {isSubscribed ? 'Subscribed' : 'Reconnecting'}
                  </span>
                </div>
                <div className="h-px bg-surface-800/60" />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-surface-500">Active Alerts</span>
                  <span className={`text-xs font-mono ${activeAlertCount > 0 ? 'text-critical-400' : 'text-healthy-400'}`}>
                    {activeAlertCount}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <EventLogs eventLogs={eventLogs} />
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 pb-6 flex items-center justify-between text-xs text-surface-700">
          <span>Smart Gearbox Monitoring System v1.0</span>
          <span>
            {isDemoMode
              ? 'Running in demo mode — configure Supabase for live data'
              : isConnected
                ? 'Receiving live sensor data'
                : 'No recent inserts — displaying last known sensor reading'}
          </span>
        </footer>
      </main>
    </div>
  );
};

export default Dashboard;
