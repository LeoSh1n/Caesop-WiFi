import type {
  AppSettings,
  PresenceState,
  TransmissionLogItem,
} from '../types/presence';

const SETTINGS_KEY = 'home_wifi_presence_settings_v1';
const PRESENCE_KEY = 'home_wifi_presence_state_v1';
const LOGS_KEY = 'home_wifi_presence_logs_v1';

export const MAX_LOG_ITEMS = 30;

export const DEFAULT_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbxbMkLkGdldddbY1QHjBsNZsKj-Q5KBC6YLGX46DX5xAFeJAbm1rcZ0lrYAsRN3PEcJPQ/exec';

export const DEFAULT_SETTINGS: AppSettings = {
  webhookUrl: DEFAULT_WEBHOOK_URL,
  deviceId: '내 휴대폰',
  homeSsid: '',
};

export const DEFAULT_PRESENCE: PresenceState = {
  mode: 'STANDBY',
  lastSentAt: null,
  lastSentStatus: null,
  lastActivityAt: null,
  lastPingDispatchedAt: null,
};

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;

    // Populate default GAS URL only when previously saved URL is empty
    const savedUrl = typeof parsed.webhookUrl === 'string' ? parsed.webhookUrl.trim() : '';
    const savedDeviceId =
      typeof parsed.deviceId === 'string' && parsed.deviceId.trim()
        ? parsed.deviceId
        : DEFAULT_SETTINGS.deviceId;
    const savedSsid =
      typeof parsed.homeSsid === 'string' && parsed.homeSsid !== '우리집_WiFi'
        ? parsed.homeSsid
        : '';

    return {
      webhookUrl: savedUrl ? parsed.webhookUrl! : DEFAULT_WEBHOOK_URL,
      deviceId: savedDeviceId,
      homeSsid: savedSsid,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPresenceState(): PresenceState {
  try {
    const raw = window.localStorage.getItem(PRESENCE_KEY);
    if (!raw) return DEFAULT_PRESENCE;
    const parsed = JSON.parse(raw) as Partial<PresenceState>;
    const mode =
      parsed.mode === 'IN' || parsed.mode === 'OUT' || parsed.mode === 'STANDBY'
        ? parsed.mode
        : 'STANDBY';
    return {
      mode,
      lastSentAt: typeof parsed.lastSentAt === 'number' ? parsed.lastSentAt : null,
      lastSentStatus: parsed.lastSentStatus ?? null,
      lastActivityAt: typeof parsed.lastActivityAt === 'number' ? parsed.lastActivityAt : null,
      lastPingDispatchedAt:
        typeof parsed.lastPingDispatchedAt === 'number' ? parsed.lastPingDispatchedAt : null,
    };
  } catch {
    return DEFAULT_PRESENCE;
  }
}

export function savePresenceState(state: PresenceState): void {
  try {
    window.localStorage.setItem(PRESENCE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLogs(): TransmissionLogItem[] {
  try {
    const raw = window.localStorage.getItem(LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as Partial<TransmissionLogItem>[])
      .filter((item) => item && typeof item.id === 'string' && typeof item.status === 'string')
      .map((item): TransmissionLogItem => ({
        id: item.id!,
        timestamp: typeof item.timestamp === 'number' ? item.timestamp : Date.now(),
        status: item.status!,
        payloadJson:
          typeof item.payloadJson === 'string'
            ? item.payloadJson
            : JSON.stringify({ deviceId: '내 휴대폰', status: item.status }),
        trigger: item.trigger === '활동 감지' ? '활동 감지' : '수동 버튼',
        outcome: item.outcome === 'error' ? 'error' : 'success',
        message: typeof item.message === 'string' ? item.message : '전송 완료',
        durationMs: typeof item.durationMs === 'number' ? item.durationMs : 0,
      }))
      .slice(0, MAX_LOG_ITEMS);
  } catch {
    return [];
  }
}

export function saveLogs(logs: TransmissionLogItem[]): void {
  try {
    window.localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(0, MAX_LOG_ITEMS)));
  } catch {
    // Ignore storage quota errors
  }
}
