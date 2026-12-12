import {
  Activity,
  Home,
  Loader2,
  LogOut,
  Send,
  TimerOff,
} from 'lucide-react';
import type { SignalStatus } from '../types/presence';

interface SignalControlPanelProps {
  deviceId: string;
  online: boolean;
  urlValid: boolean;
  isSending: SignalStatus | null;
  onSendSignal: (status: SignalStatus) => void;
}

export function SignalControlPanel({
  deviceId,
  online,
  urlValid,
  isSending,
  onSendSignal,
}: SignalControlPanelProps) {
  const busy = isSending !== null;
  const disabled = busy || !urlValid;

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">출입 신호 전송</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            전송 대상 기기: <span className="font-semibold text-slate-700">{deviceId.trim() || '내 휴대폰'}</span>
            {' · '}
            <span className={online ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
              {online ? '온라인' : '오프라인'}
            </span>
          </p>
        </div>

        {isSending && (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{isSending} 신호 전송 중…</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* 1. 입실(IN) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSendSignal('IN')}
          className="sm:col-span-2 flex items-center justify-between gap-3 min-h-[56px] px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-semibold text-sm transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="flex items-center gap-2.5">
            {isSending === 'IN' ? (
              <Loader2 className="w-5 h-5 animate-spin shrink-0" />
            ) : (
              <Home className="w-5 h-5 shrink-0" />
            )}
            <span>입실(IN)</span>
          </span>
          <span className="font-mono text-xs text-emerald-100">
            {isSending === 'IN' ? '전송 중…' : 'IN 상태 기록'}
          </span>
        </button>

        {/* 2. 활동 갱신(PING) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSendSignal('PING')}
          className="flex items-center justify-between gap-3 min-h-[52px] px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 active:scale-[0.99] text-slate-900 font-semibold text-sm transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="flex items-center gap-2">
            {isSending === 'PING' ? (
              <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
            ) : (
              <Activity className="w-4 h-4 text-blue-600 shrink-0" />
            )}
            <span>활동 갱신(PING)</span>
          </span>
          <span className="font-mono text-xs text-slate-500">
            {isSending === 'PING' ? '전송 중…' : '30분 초기화'}
          </span>
        </button>

        {/* 3. 수동 퇴실(OUT) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSendSignal('OUT')}
          className="flex items-center justify-between gap-3 min-h-[52px] px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 active:scale-[0.99] text-slate-900 font-semibold text-sm transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="flex items-center gap-2">
            {isSending === 'OUT' ? (
              <Loader2 className="w-4 h-4 animate-spin text-slate-700 shrink-0" />
            ) : (
              <LogOut className="w-4 h-4 text-slate-700 shrink-0" />
            )}
            <span>수동 퇴실(OUT)</span>
          </span>
          <span className="font-mono text-xs text-slate-500">
            {isSending === 'OUT' ? '전송 중…' : 'OUT 상태 기록'}
          </span>
        </button>

        {/* 4. 카톡 연결 테스트(TEST) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSendSignal('TEST')}
          className="flex items-center justify-between gap-3 min-h-[52px] px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="flex items-center gap-2">
            {isSending === 'TEST' ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <Send className="w-4 h-4 shrink-0" />
            )}
            <span>카톡 연결 테스트(TEST)</span>
          </span>
          <span className="font-mono text-xs text-blue-100">
            {isSending === 'TEST' ? '전송 중…' : 'TEST'}
          </span>
        </button>

        {/* 5. 자동퇴실 신호 테스트(AUTO_OUT) */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSendSignal('AUTO_OUT')}
          className="flex items-center justify-between gap-3 min-h-[52px] px-4 py-3 rounded-xl bg-amber-50/90 hover:bg-amber-100/90 border border-amber-200 active:scale-[0.99] text-amber-950 font-semibold text-sm transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="flex items-center gap-2 min-w-0">
            {isSending === 'AUTO_OUT' ? (
              <Loader2 className="w-4 h-4 animate-spin text-amber-700 shrink-0" />
            ) : (
              <TimerOff className="w-4 h-4 text-amber-700 shrink-0" />
            )}
            <span className="truncate">자동퇴실 신호 테스트(AUTO_OUT)</span>
          </span>
          <span className="font-mono text-xs text-amber-800 shrink-0">
            {isSending === 'AUTO_OUT' ? '전송 중…' : '테스트'}
          </span>
        </button>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-500">
        화면 터치, 클릭, 키 입력, 스크롤이 감지되면 마지막 활동 시각이 갱신되며, <span className="font-semibold text-slate-700">IN</span> 상태일 때는 최소 60초 간격으로 자동 <span className="font-mono">PING</span>이 전송됩니다.
      </p>
    </section>
  );
}
