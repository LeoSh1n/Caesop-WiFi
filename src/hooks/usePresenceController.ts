import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PRESENCE,
  DEFAULT_SETTINGS,
  MAX_LOG_ITEMS,
  loadLogs,
  loadPresenceState,
  loadSettings,
  saveLogs,
  savePresenceState,
  saveSettings,
} from '../services/storage';
import { sendGasPresenceSignal, validateGasWebhookUrl } from '../services/webhook';
import type {
  AppSettings,
  PresenceState,
  SignalStatus,
  ToastMessage,
  TransmissionLogItem,
  TransmissionTrigger,
} from '../types/presence';

export const ACTIVITY_PING_DEBOUNCE_MS = 60_000;

function getSuccessToastContent(status: SignalStatus): { title: string; detail: string } {
  switch (status) {
    case 'IN':
      return {
        title: '입실(IN) 신호 전송 완료',
        detail: '현재 추정 상태가 IN으로 기록되었습니다.',
      };
    case 'PING':
      return {
        title: '활동 갱신(PING) 전송 완료',
        detail: '서버 기준 30분 무반응 타이머가 초기화되었습니다.',
      };
    case 'OUT':
      return {
        title: '수동 퇴실(OUT) 신호 전송 완료',
        detail: '현재 추정 상태가 OUT으로 기록되었습니다.',
      };
    case 'TEST':
      return {
        title: '카톡 연결 테스트(TEST) 전송 완료',
        detail: 'Google Apps Script의 카카오톡 테스트 알림을 확인해 주세요.',
      };
    case 'AUTO_OUT':
      return {
        title: '자동퇴실 신호 테스트(AUTO_OUT) 전송 완료',
        detail: '서버 상태가 IN일 때 OUT 전환 및 카톡 발송을 테스트했습니다.',
      };
  }
}

export function usePresenceController() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [presence, setPresence] = useState<PresenceState>(() => loadPresenceState());
  const [logs, setLogs] = useState<TransmissionLogItem[]>(() => loadLogs());
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [now, setNow] = useState<number>(() => Date.now());
  const [isSending, setIsSending] = useState<SignalStatus | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const settingsRef = useRef(settings);
  const presenceRef = useRef(presence);
  const onlineRef = useRef(online);
  const sendingLockRef = useRef(false);
  const lastActivityUiSyncRef = useRef<number>(0);
  const lastPingAttemptAtRef = useRef<number>(presence.lastPingDispatchedAt ?? 0);
  const toastTimerRef = useRef<number | null>(null);

  settingsRef.current = settings;
  presenceRef.current = presence;
  onlineRef.current = online;

  const showToast = useCallback((next: Omit<ToastMessage, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToast({ ...next, id });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 4000);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    savePresenceState(presence);
  }, [presence]);

  useEffect(() => {
    saveLogs(logs);
  }, [logs]);

  const appendLog = useCallback((item: TransmissionLogItem) => {
    setLogs((prev) => [item, ...prev].slice(0, MAX_LOG_ITEMS));
  }, []);

  const dispatchSignal = useCallback(
    async (
      status: SignalStatus,
      trigger: TransmissionTrigger
    ): Promise<{ ok: boolean; invalidUrl?: boolean }> => {
      const currentSettings = settingsRef.current;
      const validation = validateGasWebhookUrl(currentSettings.webhookUrl);

      if (!validation.valid) {
        showToast({
          tone: 'error',
          title: '웹 앱 URL 확인 필요',
          detail: validation.reason,
        });
        return { ok: false, invalidUrl: true };
      }

      if (sendingLockRef.current) {
        return { ok: false };
      }

      sendingLockRef.current = true;
      setIsSending(status);

      const deviceId = currentSettings.deviceId.trim() || DEFAULT_SETTINGS.deviceId;
      const result = await sendGasPresenceSignal({
        webhookUrl: currentSettings.webhookUrl,
        deviceId,
        status,
      });

      const sentTimestamp = Date.now();
      if (status === 'IN' || status === 'PING') {
        lastPingAttemptAtRef.current = sentTimestamp;
      }

      appendLog({
        id: `${sentTimestamp}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: sentTimestamp,
        status,
        payloadJson: result.payloadJson,
        trigger,
        outcome: result.outcome,
        message: result.message,
        durationMs: result.durationMs,
      });

      setPresence((prev) => {
        if (status === 'IN') {
          return {
            ...prev,
            mode: 'IN',
            lastSentAt: sentTimestamp,
            lastSentStatus: 'IN',
            lastPingDispatchedAt: sentTimestamp,
          };
        }

        if (status === 'PING') {
          return {
            ...prev,
            lastSentAt: sentTimestamp,
            lastSentStatus: 'PING',
            lastPingDispatchedAt: sentTimestamp,
          };
        }

        if (status === 'OUT' || status === 'AUTO_OUT') {
          return {
            ...prev,
            mode: 'OUT',
            lastSentAt: sentTimestamp,
            lastSentStatus: status,
          };
        }

        // TEST does not change IN/OUT/STANDBY mode
        return {
          ...prev,
          lastSentAt: sentTimestamp,
          lastSentStatus: 'TEST',
        };
      });

      if (result.ok) {
        const content = getSuccessToastContent(status);
        showToast({
          tone: 'success',
          title: content.title,
          detail: content.detail,
        });
      } else {
        showToast({
          tone: 'error',
          title: `${status} 신호 전송 실패`,
          detail: result.message,
        });
      }

      sendingLockRef.current = false;
      setIsSending(null);
      return { ok: result.ok };
    },
    [appendLog, showToast]
  );

  // Track online/offline browser state
  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Global user activity detection + 60-second debounced PING while IN
  useEffect(() => {
    const handleActivity = () => {
      const activityTs = Date.now();

      // Throttle UI timestamp updates to ~1s so rapid scroll/touch stays smooth
      if (activityTs - lastActivityUiSyncRef.current >= 1000) {
        lastActivityUiSyncRef.current = activityTs;
        setPresence((prev) => ({
          ...prev,
          lastActivityAt: activityTs,
        }));
      }

      // Only send debounced PING automatically when estimated status is IN
      if (presenceRef.current.mode !== 'IN') return;
      if (sendingLockRef.current) return;
      if (!onlineRef.current) return;

      const validation = validateGasWebhookUrl(settingsRef.current.webhookUrl);
      if (!validation.valid) return;

      const lastPingAt = Math.max(
        lastPingAttemptAtRef.current,
        presenceRef.current.lastPingDispatchedAt ?? 0
      );

      if (activityTs - lastPingAt >= ACTIVITY_PING_DEBOUNCE_MS) {
        lastPingAttemptAtRef.current = activityTs;
        void dispatchSignal('PING', '활동 감지');
      }
    };

    window.addEventListener('touchstart', handleActivity, { passive: true, capture: true });
    window.addEventListener('pointerdown', handleActivity, { passive: true, capture: true });
    window.addEventListener('keydown', handleActivity, { passive: true, capture: true });
    window.addEventListener('scroll', handleActivity, { passive: true, capture: true });

    return () => {
      window.removeEventListener('touchstart', handleActivity, { capture: true });
      window.removeEventListener('pointerdown', handleActivity, { capture: true });
      window.removeEventListener('keydown', handleActivity, { capture: true });
      window.removeEventListener('scroll', handleActivity, { capture: true });
    };
  }, [dispatchSignal]);

  // 1-second UI tick for debounce countdown display
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const updateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setPresence(DEFAULT_PRESENCE);
    lastPingAttemptAtRef.current = 0;
    showToast({
      tone: 'info',
      title: '설정이 기본값으로 초기화되었습니다',
      detail: '기본 웹 앱 URL과 기기 이름(내 휴대폰)이 복원되었습니다.',
    });
  }, [showToast]);

  const clearLogs = useCallback(() => {
    setLogs([]);
    showToast({
      tone: 'info',
      title: '전송 로그를 모두 비웠습니다',
    });
  }, [showToast]);

  const pingCooldownRemainingMs =
    presence.mode === 'IN' && presence.lastPingDispatchedAt !== null
      ? Math.max(0, ACTIVITY_PING_DEBOUNCE_MS - (now - presence.lastPingDispatchedAt))
      : 0;

  return {
    settings,
    presence,
    logs,
    online,
    isSending,
    toast,
    pingCooldownRemainingMs,
    dispatchSignal,
    updateSettings,
    resetSettings,
    clearLogs,
    dismissToast,
  };
}
