export type SignalStatus = 'IN' | 'PING' | 'OUT' | 'AUTO_OUT' | 'TEST';

export type PresenceMode = 'IN' | 'OUT' | 'STANDBY';

export type AppTab = 'control' | 'logs' | 'settings';

export type LogFilter = 'ALL' | SignalStatus;

export interface AppSettings {
  webhookUrl: string;
  deviceId: string;
  homeSsid: string;
}

export interface PresenceState {
  mode: PresenceMode;
  lastSentAt: number | null;
  lastSentStatus: SignalStatus | null;
  lastActivityAt: number | null;
  lastPingDispatchedAt: number | null;
}

export type TransmissionTrigger = '수동 버튼' | '활동 감지';

export type TransmissionOutcome = 'success' | 'error';

export interface TransmissionLogItem {
  id: string;
  timestamp: number;
  status: SignalStatus;
  payloadJson: string;
  trigger: TransmissionTrigger;
  outcome: TransmissionOutcome;
  message: string;
  durationMs: number;
}

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  title: string;
  detail?: string;
}
