import type { PresenceMode, SignalStatus } from '../types/presence';

export function formatTimeHHMMSS(timestamp: number | null): string {
  if (!timestamp) return '기록 없음';
  const date = new Date(timestamp);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function formatDateTimeCompact(timestamp: number | null): string {
  if (!timestamp) return '—';
  const date = new Date(timestamp);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${month}/${day} ${hh}:${mm}:${ss}`;
}

export function getPresenceMeta(mode: PresenceMode): {
  code: string;
  label: string;
  description: string;
  surfaceClass: string;
  accentTextClass: string;
} {
  switch (mode) {
    case 'IN':
      return {
        code: 'IN',
        label: '입실 중 (추정)',
        description:
          '화면 활동 감지 시 최소 60초 간격으로 서버에 PING 신호를 보내 30분 타이머를 갱신합니다.',
        surfaceClass: 'bg-emerald-50/70 border-emerald-200',
        accentTextClass: 'text-emerald-700',
      };
    case 'OUT':
      return {
        code: 'OUT',
        label: '퇴실 (추정)',
        description: '수동 퇴실 또는 자동퇴실 테스트 신호가 전송된 상태입니다.',
        surfaceClass: 'bg-slate-100/80 border-slate-200',
        accentTextClass: 'text-slate-700',
      };
    case 'STANDBY':
      return {
        code: '대기',
        label: '대기 상태',
        description: '입실(IN) 또는 테스트 신호를 전송하면 추정 상태가 기록됩니다.',
        surfaceClass: 'bg-blue-50/60 border-blue-200',
        accentTextClass: 'text-blue-700',
      };
  }
}

export function getSignalMeta(status: SignalStatus): {
  label: string;
  textClass: string;
} {
  switch (status) {
    case 'IN':
      return { label: '입실', textClass: 'text-emerald-700' };
    case 'PING':
      return { label: '활동 갱신', textClass: 'text-blue-700' };
    case 'OUT':
      return { label: '수동 퇴실', textClass: 'text-slate-700' };
    case 'AUTO_OUT':
      return { label: '자동퇴실 테스트', textClass: 'text-amber-700' };
    case 'TEST':
      return { label: '카톡 연결 테스트', textClass: 'text-indigo-700' };
  }
}
