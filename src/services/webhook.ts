import type { SignalStatus, TransmissionOutcome } from '../types/presence';

export const GAS_URL_PREFIX = 'https://script.google.com/macros/s/';
export const GAS_URL_SUFFIX = '/exec';

export interface WebhookValidationResult {
  valid: boolean;
  reason?: string;
}

export interface WebhookSendResult {
  ok: boolean;
  outcome: TransmissionOutcome;
  payloadJson: string;
  message: string;
  durationMs: number;
}

export function validateGasWebhookUrl(rawUrl: string): WebhookValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      reason: 'Google Apps Script 웹 앱 URL을 입력해 주세요.',
    };
  }

  if (!trimmed.startsWith(GAS_URL_PREFIX)) {
    return {
      valid: false,
      reason: `URL은 ${GAS_URL_PREFIX} 로 시작해야 합니다.`,
    };
  }

  if (!trimmed.endsWith(GAS_URL_SUFFIX)) {
    return {
      valid: false,
      reason: `URL은 ${GAS_URL_SUFFIX} 로 끝나야 합니다. (/dev 테스트 주소는 사용할 수 없습니다)`,
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.pathname.length <= GAS_URL_SUFFIX.length + 10) {
      return {
        valid: false,
        reason: '올바른 Google Apps Script 배포 ID가 포함되어 있는지 확인해 주세요.',
      };
    }
  } catch {
    return {
      valid: false,
      reason: '올바른 URL 형식이 아닙니다.',
    };
  }

  return { valid: true };
}

export function buildSignalPayload(deviceId: string, status: SignalStatus): string {
  return JSON.stringify({
    deviceId: deviceId.trim() || '내 휴대폰',
    status,
  });
}

/**
 * Calls the Google Apps Script Web App using `mode: 'no-cors'` and
 * `Content-Type: 'text/plain;charset=utf-8'` with a serialized JSON body.
 */
export async function sendGasPresenceSignal(params: {
  webhookUrl: string;
  deviceId: string;
  status: SignalStatus;
}): Promise<WebhookSendResult> {
  const startedAt = performance.now();
  const targetUrl = params.webhookUrl.trim();
  const payloadJson = buildSignalPayload(params.deviceId, params.status);

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      ok: false,
      outcome: 'error',
      payloadJson,
      message: '브라우저가 오프라인 상태여서 신호를 전송할 수 없습니다.',
      durationMs: Math.round(performance.now() - startedAt),
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);

  try {
    await fetch(targetUrl, {
      method: 'POST',
      mode: 'no-cors',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: payloadJson,
      signal: controller.signal,
    });

    window.clearTimeout(timeoutId);
    const durationMs = Math.round(performance.now() - startedAt);

    return {
      ok: true,
      outcome: 'success',
      payloadJson,
      message: '전송 완료 (no-cors · text/plain JSON)',
      durationMs,
    };
  } catch (err) {
    window.clearTimeout(timeoutId);
    const durationMs = Math.round(performance.now() - startedAt);
    const message =
      err instanceof DOMException && err.name === 'AbortError'
        ? '요청 시간이 초과되었습니다. (12초)'
        : '네트워크 오류로 Google Apps Script 호출에 실패했습니다.';

    return {
      ok: false,
      outcome: 'error',
      payloadJson,
      message,
      durationMs,
    };
  }
}
