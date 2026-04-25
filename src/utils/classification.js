/**
 * Temperature classification
 * Normal: < 40°C
 * Alert: ≥ 40°C
 */
const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

export const classifyTemperature = (temp) => {
  const value = toNumber(temp);
  if (value !== null && value >= 40) {
    return {
      status: 'critical',
      label: 'Overheat',
      color: 'critical',
      message: 'Overheat Warning — Temperature exceeds safe threshold',
    };
  }
  return {
    status: 'healthy',
    label: 'Normal',
    color: 'healthy',
    message: 'Temperature within normal range',
  };
};

/**
 * Vibration classification (RMS)
 * < 0.6 → Healthy
 * 0.6 – 0.85 → Misalignment
 * > 0.85 → Bearing Failure
 */
export const classifyVibration = (rms) => {
  const value = toNumber(rms);
  if (value !== null && value > 0.85) {
    return {
      status: 'critical',
      label: 'Bearing Failure',
      color: 'critical',
      message: 'Critical — Bearing failure detected',
    };
  }
  if (value !== null && value >= 0.6) {
    return {
      status: 'warning',
      label: 'Misalignment',
      color: 'warning',
      message: 'Warning — Shaft misalignment detected',
    };
  }
  return {
    status: 'healthy',
    label: 'Healthy',
    color: 'healthy',
    message: 'Vibration within normal operating range',
  };
};

/**
 * Get the highest severity alert from current readings
 */
export const getAlerts = (temperature, vibration) => {
  const alerts = [];
  const safeTemp = toNumber(temperature);
  const safeVibration = toNumber(vibration);
  const tempClass = classifyTemperature(safeTemp);
  const vibClass = classifyVibration(safeVibration);

  if (tempClass.status !== 'healthy' && safeTemp !== null) {
    alerts.push({
      type: 'temperature',
      severity: tempClass.status,
      message: tempClass.message,
      value: `${safeTemp.toFixed(1)}°C`,
    });
  }

  if (vibClass.status !== 'healthy' && safeVibration !== null) {
    alerts.push({
      type: 'vibration',
      severity: vibClass.status,
      message: vibClass.message,
      value: `${safeVibration.toFixed(3)} RMS`,
    });
  }

  return alerts;
};

/**
 * Format timestamp for display
 */
export const formatTimestamp = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};

export const formatFullTimestamp = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};
