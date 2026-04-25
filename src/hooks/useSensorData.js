import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { getAlerts } from '../utils/classification';

const MAX_HISTORY = 50;
const SENSOR_STALE_MS = 2 * 60 * 1000; // 2 minutes
const STATUS_TICK_MS = 5 * 1000;
const LAST_READING_CACHE_KEY = 'gearbox:last-reading-v1';

const toNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const toEpoch = (value) => {
  const ts = new Date(value).getTime();
  return Number.isFinite(ts) ? ts : 0;
};

const normalizeReading = (reading) => {
  if (!reading || typeof reading !== 'object') return null;

  const createdAtSource = reading.created_at ?? reading.timestamp;
  const createdAtEpoch = toEpoch(createdAtSource);
  if (!createdAtEpoch) return null;

  return {
    ...reading,
    created_at: new Date(createdAtEpoch).toISOString(),
    temperature: toNumber(reading.temperature ?? reading.temp),
    vibration_rms: toNumber(
      reading.vibration_rms ?? reading.vibration ?? reading.vibrationRms
    ),
  };
};

const sortByCreatedAtAsc = (rows) => {
  return [...rows].sort((a, b) => toEpoch(a.created_at) - toEpoch(b.created_at));
};

const readCachedReading = () => {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(LAST_READING_CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    return normalizeReading(parsed);
  } catch {
    return null;
  }
};

const cacheLatestReading = (reading) => {
  if (!reading || typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(LAST_READING_CACHE_KEY, JSON.stringify(reading));
  } catch {
    // Ignore storage write failures.
  }
};


export const useSensorData = () => {
  const [readings, setReadings] = useState([]);
  const [currentReading, setCurrentReading] = useState(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [eventLogs, setEventLogs] = useState([]);
  const [nowMs, setNowMs] = useState(Date.now());
  const lastReadingRef = useRef(null);

  // Tick every 5s to check for stale data
  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, STATUS_TICK_MS);
    return () => clearInterval(interval);
  }, []);

  const addEventLog = useCallback((reading) => {
    const alerts = getAlerts(reading.temperature, reading.vibration_rms);
    if (alerts.length > 0) {
      const newLogs = alerts.map((alert) => ({
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        message: alert.message,
        timestamp: reading.created_at,
        severity: alert.severity,
        value: alert.value,
        type: alert.type,
      }));

      setEventLogs((prev) => [...newLogs, ...prev].slice(0, 100));
    }
  }, []);

  const processNewReading = useCallback(
    (reading) => {
      const normalized = normalizeReading(reading);
      if (!normalized) return;

      setCurrentReading(normalized);
      lastReadingRef.current = normalized;
      cacheLatestReading(normalized);
      setReadings((prev) => [...prev, normalized].slice(-MAX_HISTORY));
      addEventLog(normalized);
    },
    [addEventLog]
  );

  // Connect to Supabase
  const connectToSupabase = useCallback(async () => {
    const cachedReading = readCachedReading();

    if (cachedReading) {
      setCurrentReading(cachedReading);
      lastReadingRef.current = cachedReading;
      setReadings((prev) => (prev.length > 0 ? prev : [cachedReading]));
    }

    if (!isSupabaseConfigured() || !supabase) {
      console.error('Supabase not configured. Check .env file.');
      setIsSubscribed(false);
      return;
    }

    try {
      // Fetch initial data
      const { data, error } = await supabase
        .from('gearbox_data')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(MAX_HISTORY);

      if (error) throw error;

      const normalizedData = sortByCreatedAtAsc(
        (data || []).map((row) => normalizeReading(row)).filter(Boolean)
      );

      if (normalizedData.length > 0) {
        setReadings(normalizedData);
        const last = normalizedData[normalizedData.length - 1];
        setCurrentReading(last);
        lastReadingRef.current = last;
        cacheLatestReading(last);

        // Generate event logs from fetched data
        normalizedData.forEach((r) => addEventLog(r));
      }

      // Subscribe to realtime
      const channel = supabase
        .channel('gearbox_data-channel')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'gearbox_data',
          },
          (payload) => {
            processNewReading(payload.new);
          }
        )
        .subscribe((status) => {
          setIsSubscribed(status === 'SUBSCRIBED');
        });

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.warn('Supabase connection failed:', err);
      setIsSubscribed(false);
    }
  }, [processNewReading, addEventLog]);

  useEffect(() => {
    const cleanup = connectToSupabase();

    return () => {
      cleanup.then(fn => fn && fn());
    };
  }, [connectToSupabase]);

  const lastReadingTime = currentReading ? toEpoch(currentReading.created_at) : 0;
  const isConnected = Boolean(currentReading) && nowMs - lastReadingTime <= SENSOR_STALE_MS;

  return {
    readings,
    currentReading,
    isConnected,
    isDemoMode: false, // always false now
    eventLogs,
    lastUpdatedAt: currentReading?.created_at ?? null,
    isSubscribed,
  };
};
