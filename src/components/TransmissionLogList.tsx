import { useState } from 'react';
import { ArrowRight, CheckCircle2, History, Trash2, XCircle } from 'lucide-react';
import type { LogFilter, TransmissionLogItem } from '../types/presence';
import { formatDateTimeCompact, getSignalMeta } from '../utils/formatters';

interface TransmissionLogListProps {
  logs: TransmissionLogItem[];
  compact?: boolean;
  onClearLogs: () => void;
  onViewAll?: () => void;
}

const FILTER_OPTIONS: { value: LogFilter; label: string }[] = [
  { value: 'ALL', label: '전체' },
  { value: 'IN', label: 'IN' },
  { value: 'PING', label: 'PING' },
  { value: 'OUT', label: 'OUT' },
  { value: 'AUTO_OUT', label: 'AUTO_OUT' },
  { value: 'TEST', label: 'TEST' },
];

export function TransmissionLogList({
  logs,
  compact = false,
  onClearLogs,
  onViewAll,
}: TransmissionLogListProps) {
  const [filter, setFilter] = useState<LogFilter>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredLogs =
    filter === 'ALL' ? logs : logs.filter((item) => item.status === filter);
  const displayedLogs = compact ? filteredLogs.slice(0, 6) : filteredLogs;

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    setConfirmClear(false);
    onClearLogs();
  };

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            {compact ? '최근 전송 로그' : '신호 전송 로그'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
            최근 {logs.length}건 · 최대 30건 보관
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {logs.length > 0 && (
            <button
              type="button"
              onClick={handleClearClick}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                confirmClear
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'text-slate-600 hover:text-red-700 hover:bg-red-50 border border-slate-200'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{confirmClear ? '한 번 더 눌러 비우기' : '로그 비우기'}</span>
            </button>
          )}
        </div>
      </div>

      {!compact && (
        <div className="mt-4 flex items-center gap-1 p-1 rounded-xl bg-slate-100 overflow-x-auto">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilter(opt.value)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4">
        {displayedLogs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] py-10 px-4 text-center">
            <History className="w-7 h-7 text-slate-400 mx-auto" aria-hidden="true" />
            <p className="mt-2.5 text-sm font-medium text-slate-700">
              {logs.length === 0 ? '아직 전송 기록이 없습니다' : '선택한 상태의 기록이 없습니다'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              출입 신호나 테스트 버튼을 실행하면 전송한 페이로드와 결과가 여기에 기록됩니다.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {displayedLogs.map((item) => {
              const signalMeta = getSignalMeta(item.status);
              const isSuccess = item.outcome === 'success';
              const OutcomeIcon = isSuccess ? CheckCircle2 : XCircle;

              return (
                <li key={item.id} className="py-3.5 first:pt-1 last:pb-1">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <OutcomeIcon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isSuccess ? 'text-emerald-600' : 'text-red-600'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                        <span className={`font-mono font-bold ${signalMeta.textClass}`}>
                          {item.status}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {signalMeta.label}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isSuccess ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {isSuccess ? '성공' : '실패'}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-600 break-words">
                        {item.message}
                      </p>

                      <div className="mt-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200/80 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 break-all">
                        {item.payloadJson}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400 font-mono tabular-nums">
                        <span>{formatDateTimeCompact(item.timestamp)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans">{item.trigger}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.durationMs}ms</span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {compact && logs.length > 0 && onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="mt-4 w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
        >
          <span>전체 로그 보기 ({logs.length}건)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      )}
    </section>
  );
}
