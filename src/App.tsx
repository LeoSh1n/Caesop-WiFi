import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  History,
  Info,
  Radio,
  Send,
  Settings,
  X,
  XCircle,
} from 'lucide-react';
import { IphoneShortcutsTool } from './components/IphoneShortcutsTool';
import { SettingsPanel } from './components/SettingsPanel';
import { SignalControlPanel } from './components/SignalControlPanel';
import { StatusHeroCard } from './components/StatusHeroCard';
import { TransmissionLogList } from './components/TransmissionLogList';
import { usePresenceController } from './hooks/usePresenceController';
import { buildSignalPayload, validateGasWebhookUrl } from './services/webhook';
import type { AppTab, SignalStatus } from './types/presence';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('control');

  const {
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
  } = usePresenceController();

  const urlValidation = validateGasWebhookUrl(settings.webhookUrl);

  const handleSendSignal = async (status: SignalStatus) => {
    const res = await dispatchSignal(status, '수동 버튼');
    if (res.invalidUrl) {
      setActiveTab('settings');
    }
  };

  const payloadPreview = JSON.stringify(
    JSON.parse(
      buildSignalPayload(
        settings.deviceId,
        presence.mode === 'IN' ? 'PING' : presence.mode === 'OUT' ? 'OUT' : 'IN'
      )
    ),
    null,
    2
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Desktop Top Bar (3-zone contract) */}
      <header className="hidden lg:block bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('control');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            홈 와이파이 출입 트래커
          </a>

          <nav aria-label="주 메뉴" className="flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('control')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'control'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              출입 제어
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'logs'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              전송 로그
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'settings'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              연동 설정
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              disabled={isSending !== null || !urlValidation.valid}
              onClick={() => void handleSendSignal('TEST')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSending === 'TEST' ? '전송 중…' : '카톡 연결 테스트'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Header */}
      <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3.5">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight text-slate-900 truncate">
              홈 와이파이 출입 트래커
            </h1>
            <p className="text-xs text-slate-500 truncate">
              {settings.deviceId.trim() || '내 휴대폰'}
              {settings.homeSsid.trim() ? ` · ${settings.homeSsid.trim()}` : ''}
            </p>
          </div>
          <span
            className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
              online ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {online ? '온라인' : '오프라인'}
          </span>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50"
        >
          <div
            className={`rounded-xl border bg-white p-3.5 shadow-lg flex items-start gap-3 ${
              toast.tone === 'success'
                ? 'border-emerald-200'
                : toast.tone === 'warning'
                  ? 'border-amber-200'
                  : toast.tone === 'error'
                    ? 'border-red-200'
                    : 'border-blue-200'
            }`}
          >
            {toast.tone === 'success' && (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            )}
            {toast.tone === 'warning' && (
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            {toast.tone === 'error' && (
              <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            )}
            {toast.tone === 'info' && (
              <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900">{toast.title}</div>
              {toast.detail && (
                <p className="mt-0.5 text-xs text-slate-600 break-words">{toast.detail}</p>
              )}
            </div>
            <button
              type="button"
              aria-label="알림 닫기"
              onClick={dismissToast}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 pb-24 lg:pb-10">
        {activeTab === 'control' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <StatusHeroCard
                presence={presence}
                settings={settings}
                pingCooldownRemainingMs={pingCooldownRemainingMs}
                urlValid={urlValidation.valid}
                urlErrorReason={urlValidation.reason}
                onNavigateSettings={() => setActiveTab('settings')}
              />

              <SignalControlPanel
                deviceId={settings.deviceId}
                online={online}
                urlValid={urlValidation.valid}
                isSending={isSending}
                onSendSignal={(status) => void handleSendSignal(status)}
              />

              <IphoneShortcutsTool settings={settings} />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <TransmissionLogList
                logs={logs}
                compact
                onClearLogs={clearLogs}
                onViewAll={() => setActiveTab('logs')}
              />

              <section className="rounded-2xl bg-white border border-slate-200 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900">현재 연동 요약</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                  >
                    설정 변경
                  </button>
                </div>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-4 py-1 border-b border-slate-100">
                    <dt className="text-slate-500">기기 이름</dt>
                    <dd className="font-semibold text-slate-900">
                      {settings.deviceId.trim() || '내 휴대폰'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-1 border-b border-slate-100">
                    <dt className="text-slate-500">활동 PING 디바운스</dt>
                    <dd className="font-mono font-semibold text-slate-900">
                      IN 상태 시 최소 60초 간격
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-1 border-b border-slate-100">
                    <dt className="text-slate-500">자동 퇴실 판단</dt>
                    <dd className="font-semibold text-slate-900">
                      GAS 서버 5분 트리거 (30분 무반응)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-1">
                    <dt className="text-slate-500">웹 앱 URL 검증</dt>
                    <dd
                      className={`font-semibold ${
                        urlValidation.valid ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {urlValidation.valid ? '정상 (/exec)' : '형식 오류'}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <TransmissionLogList logs={logs} onClearLogs={clearLogs} />
            </div>

            <div className="lg:col-span-4 space-y-4">
              <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
                <h2 className="text-base font-semibold text-slate-900">신호별 전송 통계</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  {(['IN', 'PING', 'OUT', 'TEST', 'AUTO_OUT'] as SignalStatus[]).map((code) => {
                    const count = logs.filter((l) => l.status === code).length;
                    return (
                      <div
                        key={code}
                        className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-b-0"
                      >
                        <dt className="font-mono font-semibold text-slate-700">{code}</dt>
                        <dd className="font-mono tabular-nums font-bold text-slate-900">
                          {count}회
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>

              <section className="rounded-2xl bg-white border border-slate-200 p-5">
                <h3 className="text-sm font-semibold text-slate-900">전송 규격 안내</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  Google Apps Script 웹 앱(/exec)은 <span className="font-mono text-slate-800">mode: &quot;no-cors&quot;</span> 및 <span className="font-mono text-slate-800">Content-Type: &quot;text/plain;charset=utf-8&quot;</span>로 JSON 문자열을 전송해 리다이렉트와 프리플라이트 오류 없이 안정적으로 수신합니다.
                </p>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <SettingsPanel
                settings={settings}
                onUpdate={updateSettings}
                onReset={resetSettings}
              />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
                <h2 className="text-base font-semibold text-slate-900">전송 JSON 페이로드 형식</h2>
                <p className="mt-1 text-xs text-slate-500">
                  모든 신호 요청은 아래 형식의 JSON 문자열로 Google Apps Script 웹 앱에 POST 전송됩니다.
                </p>
                <pre className="mt-3 rounded-xl bg-slate-900 text-slate-100 p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                  {payloadPreview}
                </pre>
                <div className="mt-3 text-xs text-slate-500 space-y-1">
                  <div>지원 status: IN · PING · OUT · TEST · AUTO_OUT</div>
                  <div>서버 자동 처리: 5분 트리거 checkTimeoutAndAutoCheckout</div>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="하단 탭 내비게이션"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-3 h-16 max-w-xl mx-auto">
          <button
            type="button"
            onClick={() => setActiveTab('control')}
            className={`flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer ${
              activeTab === 'control'
                ? 'text-blue-600 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Radio className="w-[22px] h-[22px]" />
            <span className="text-[11px] mt-1 tracking-tight">출입 제어</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer ${
              activeTab === 'logs'
                ? 'text-blue-600 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <History className="w-[22px] h-[22px]" />
            <span className="text-[11px] mt-1 tracking-tight">전송 로그</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'text-blue-600 font-semibold'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Settings className="w-[22px] h-[22px]" />
            <span className="text-[11px] mt-1 tracking-tight">연동 설정</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
