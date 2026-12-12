import {
  Activity,
  AlertCircle,
  Clock,
  Home,
  LogOut,
  Radio,
  ServerCog,
  Settings2,
} from 'lucide-react';
import type { AppSettings, PresenceState } from '../types/presence';
import {
  formatDateTimeCompact,
  formatTimeHHMMSS,
  getPresenceMeta,
  getSignalMeta,
} from '../utils/formatters';

interface StatusHeroCardProps {
  presence: PresenceState;
  settings: AppSettings;
  pingCooldownRemainingMs: number;
  urlValid: boolean;
  urlErrorReason?: string;
  onNavigateSettings: () => void;
}

export function StatusHeroCard({
  presence,
  settings,
  pingCooldownRemainingMs,
  urlValid,
  urlErrorReason,
  onNavigateSettings,
}: StatusHeroCardProps) {
  const meta = getPresenceMeta(presence.mode);
  const StatusIcon =
    presence.mode === 'IN' ? Home : presence.mode === 'OUT' ? LogOut : Radio;
  const cooldownSec = Math.ceil(pingCooldownRemainingMs / 1000);

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
      {/* Server 5-min trigger 30-min auto-checkout notice banner */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/75 px-4 py-3.5 flex items-start gap-3">
        <ServerCog className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0">
          <div className="text-xs font-bold text-blue-950">
            서버 5분 트리거 기준 30분 무반응 자동 퇴실 안내
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-blue-900/90">
            시간 경과 계산과 30분 무반응 자동 퇴실(<span className="font-mono font-semibold">AUTO_OUT</span>) 및 카카오톡(‘나에게 보내기’) 발송은 브라우저가 아니라 Google Apps Script 서버의 5분 주기 트리거(<span className="font-mono">checkTimeoutAndAutoCheckout</span>)가 직접 판단하고 처리합니다.
          </p>
        </div>
      </div>

      {/* URL validation error banner */}
      {!urlValid && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-red-900">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="font-medium">
              {urlErrorReason ?? 'Google Apps Script 웹 앱 URL 형식이 올바르지 않습니다.'}
            </span>
          </div>
          <button
            type="button"
            onClick={onNavigateSettings}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>설정 확인</span>
          </button>
        </div>
      )}

      {/* Estimated Status Display */}
      <div className={`rounded-xl border p-5 sm:p-6 ${meta.surfaceClass}`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-600">
              <span>현재 추정 상태</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{settings.deviceId.trim() || '내 휴대폰'}</span>
              {settings.homeSsid.trim() && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{settings.homeSsid.trim()}</span>
                </>
              )}
            </div>

            <div className="mt-2 flex items-baseline gap-3 flex-wrap">
              <span
                className={`text-4xl sm:text-5xl font-bold tracking-tight font-mono tabular-nums ${meta.accentTextClass}`}
              >
                {meta.code}
              </span>
              <span className="text-xl sm:text-2xl font-semibold text-slate-900">
                {meta.label}
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-600">{meta.description}</p>
          </div>

          <div
            className={`w-12 h-12 rounded-xl border border-black/5 bg-white flex items-center justify-center shrink-0 ${meta.accentTextClass}`}
            aria-hidden="true"
          >
            <StatusIcon className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Key Time Metrics: Last Sent Time & Last Activity Time */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Last Sent Time */}
        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>마지막 전송 시각</span>
            <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
            {formatTimeHHMMSS(presence.lastSentAt)}
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
            {presence.lastSentStatus ? (
              <>
                <span
                  className={`font-semibold ${getSignalMeta(presence.lastSentStatus).textClass}`}
                >
                  {presence.lastSentStatus} ({getSignalMeta(presence.lastSentStatus).label})
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {formatDateTimeCompact(presence.lastSentAt)}
                </span>
              </>
            ) : (
              <span>아직 전송된 신호가 없습니다</span>
            )}
          </div>
        </div>

        {/* Last Activity Time + 60s Debounce Indicator */}
        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>마지막 활동 시각</span>
            <Activity className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
            {formatTimeHHMMSS(presence.lastActivityAt)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {presence.mode === 'IN' ? (
              cooldownSec > 0 ? (
                <span className="font-mono tabular-nums text-blue-700 font-medium">
                  60초 디바운스 대기 중 · {cooldownSec}초 후 PING 가능
                </span>
              ) : (
                <span className="text-emerald-700 font-medium">
                  화면 활동 시 즉시 PING 전송 가능
                </span>
              )
            ) : (
              <span>IN 상태일 때 60초 간격으로 자동 PING 전송</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
