import { useState } from 'react';
import { Check, Copy, Smartphone } from 'lucide-react';
import { buildSignalPayload } from '../services/webhook';
import type { AppSettings } from '../types/presence';

interface IphoneShortcutsToolProps {
  settings: AppSettings;
}

type CopyKey = 'url' | 'in' | 'out';

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function IphoneShortcutsTool({ settings }: IphoneShortcutsToolProps) {
  const [copiedKey, setCopiedKey] = useState<CopyKey | null>(null);

  const inPayload = buildSignalPayload(settings.deviceId, 'IN');
  const outPayload = buildSignalPayload(settings.deviceId, 'OUT');
  const trimmedUrl = settings.webhookUrl.trim();

  const handleCopy = async (key: CopyKey, value: string) => {
    if (!value) return;
    const ok = await copyTextSafe(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2000);
    }
  };

  const rows: { key: CopyKey; label: string; value: string }[] = [
    {
      key: 'url',
      label: '웹 앱 URL',
      value: trimmedUrl || '웹 앱 URL을 먼저 입력해 주세요.',
    },
    {
      key: 'in',
      label: '입실(IN) JSON 본문',
      value: inPayload,
    },
    {
      key: 'out',
      label: '퇴실(OUT) JSON 본문',
      value: outPayload,
    },
  ];

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-slate-700" aria-hidden="true" />
            <span>iPhone 단축어 복사 도구</span>
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            iOS ‘단축어’ 앱 자동화(집 Wi-Fi 연결/해제 시)의 <span className="font-semibold text-slate-700">URL 콘텐츠 가져오기(POST · JSON/텍스트)</span>에 아래 값을 복사해 붙여넣으세요.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {rows.map((row) => {
          const isCopied = copiedKey === row.key;
          const disabled = row.key === 'url' && !trimmedUrl;

          return (
            <div
              key={row.key}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-slate-500">{row.label}</div>
                <div className="mt-1 font-mono text-xs text-slate-800 break-all select-all">
                  {row.value}
                </div>
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => void handleCopy(row.key, row.value)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isCopied
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>복사</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
