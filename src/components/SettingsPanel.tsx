import { useState } from 'react';
import { AlertCircle, Check, RotateCcw } from 'lucide-react';
import { GAS_URL_PREFIX, GAS_URL_SUFFIX, validateGasWebhookUrl } from '../services/webhook';
import type { AppSettings } from '../types/presence';

interface SettingsPanelProps {
  settings: AppSettings;
  onUpdate: (next: AppSettings) => void;
  onReset: () => void;
}

export function SettingsPanel({ settings, onUpdate, onReset }: SettingsPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const urlCheck = validateGasWebhookUrl(settings.webhookUrl);

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    setConfirmReset(false);
    onReset();
  };

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">연동 설정</h2>
          <p className="mt-1 text-xs text-slate-500">
            입력한 설정은 변경 즉시 브라우저의 localStorage에 자동 저장됩니다.
          </p>
        </div>
        <span className="text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
          자동 저장 사용 중
        </span>
      </div>

      {/* 1. Google Apps Script Web App URL */}
      <div>
        <label
          htmlFor="webhook-url"
          className="block text-xs font-semibold text-slate-700 mb-1.5"
        >
          Google Apps Script 웹 앱 URL
        </label>
        <input
          id="webhook-url"
          type="url"
          value={settings.webhookUrl}
          onChange={(e) =>
            onUpdate({
              ...settings,
              webhookUrl: e.target.value,
            })
          }
          placeholder={`${GAS_URL_PREFIX}...${GAS_URL_SUFFIX}`}
          className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border bg-white text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            urlCheck.valid
              ? 'border-slate-300 focus:ring-blue-600/20 focus:border-blue-600'
              : 'border-red-400 focus:ring-red-600/20 focus:border-red-600'
          }`}
        />

        <div className="mt-2 text-xs">
          {urlCheck.valid ? (
            <span className="text-emerald-700 font-medium inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>유효한 Google Apps Script 웹 앱(/exec) 주소입니다.</span>
            </span>
          ) : (
            <span className="text-red-600 font-medium inline-flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{urlCheck.reason}</span>
            </span>
          )}
        </div>
      </div>

      {/* 2. Device ID & 3. Optional Home Wi-Fi SSID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="device-id"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            기기 이름 (deviceId)
          </label>
          <input
            id="device-id"
            type="text"
            value={settings.deviceId}
            onChange={(e) =>
              onUpdate({
                ...settings,
                deviceId: e.target.value,
              })
            }
            placeholder="내 휴대폰"
            className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            비워 두면 전송 시 기본값 ‘내 휴대폰’으로 전송됩니다.
          </p>
        </div>

        <div>
          <label
            htmlFor="home-ssid"
            className="block text-xs font-semibold text-slate-700 mb-1.5"
          >
            집 와이파이 이름 (선택 입력)
          </label>
          <input
            id="home-ssid"
            type="text"
            value={settings.homeSsid}
            onChange={(e) =>
              onUpdate({
                ...settings,
                homeSsid: e.target.value,
              })
            }
            placeholder="예: 우리집_WiFi"
            className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            상태 패널과 기기 식별 메모에 표시할 와이파이 이름입니다.
          </p>
        </div>
      </div>

      {/* Reset to Defaults */}
      <div className="pt-3 flex items-center justify-between gap-4 border-t border-slate-100">
        <p className="text-xs text-slate-500">
          기본 웹 앱 URL과 ‘내 휴대폰’ 설정으로 되돌릴 수 있습니다.
        </p>

        <button
          type="button"
          onClick={handleResetClick}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            confirmReset
              ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{confirmReset ? '한 번 더 눌러 초기화' : '기본값 초기화'}</span>
        </button>
      </div>
    </section>
  );
}
