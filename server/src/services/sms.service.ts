import { env } from '../config/env';
import { AppError } from '../utils/errors';

export interface SmsDispatchResult {
  delivered: boolean;
  provider: string;
  devOtpPreview?: string;
}

/**
 * Dispatches an OTP via the configured SMS provider.
 * In development (`SMS_PROVIDER=mock`), returns a preview ONLY when NODE_ENV !== 'production'.
 * In production, MSG91 or Twilio credentials are required.
 */
export async function sendOtpSms(mobile: string, otp: string): Promise<SmsDispatchResult> {
  if (env.SMS_PROVIDER === 'mock') {
    if (env.NODE_ENV === 'production') {
      throw new Error('Mock SMS provider is disabled in production.');
    }
    console.info(`[DEV-ONLY MOCK SMS] OTP for ${mobile}: ${otp} (expires in ${env.OTP_EXPIRY_MINUTES} min)`);
    return {
      delivered: true,
      provider: 'mock',
      devOtpPreview: otp,
    };
  }

  if (env.SMS_PROVIDER === 'msg91') {
    if (!env.MSG91_AUTH_KEY || !env.MSG91_TEMPLATE_ID) {
      const missing = [
        !env.MSG91_AUTH_KEY ? 'MSG91_AUTH_KEY' : null,
        !env.MSG91_TEMPLATE_ID ? 'MSG91_TEMPLATE_ID' : null,
      ]
        .filter(Boolean)
        .join(' and ');
      console.error(`[MSG91] Missing ${missing} environment variable.`);
      throw new AppError(
        503,
        `SMS OTP service is not configured yet (missing ${missing}).`,
        'SMS_NOT_CONFIGURED'
      );
    }
    const cleanMobile = mobile.replace(/\D/g, '');
    const res = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        authkey: env.MSG91_AUTH_KEY,
      },
      body: JSON.stringify({
        template_id: env.MSG91_TEMPLATE_ID,
        mobile: cleanMobile,
        otp,
        otp_expiry: env.OTP_EXPIRY_MINUTES,
      }),
    });
    const rawText = await res.text();
    let parsed: { type?: string; message?: string; request_id?: string } = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      // non-JSON response
    }
    if (!res.ok || parsed.type === 'error') {
      const reason = parsed.message || rawText.slice(0, 200) || `HTTP ${res.status}`;
      console.error(`[MSG91] OTP dispatch failed (HTTP ${res.status}): ${reason}`);
      throw new AppError(
        502,
        `Unable to send OTP via SMS right now (${reason}).`,
        'SMS_DISPATCH_FAILED'
      );
    }
    console.info(`[MSG91] OTP accepted for ${mobile.replace(/(\+\d{2})\d{6}(\d{4})/, '$1******$2')} (request_id=${parsed.request_id || 'n/a'})`);
    return { delivered: true, provider: 'msg91' };
  }

  if (env.SMS_PROVIDER === 'twilio') {
    if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.TWILIO_FROM_NUMBER) {
      throw new AppError(503, 'SMS OTP service is not configured yet (missing Twilio credentials).', 'SMS_NOT_CONFIGURED');
    }
    const url = `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`;
    const auth = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString('base64');
    const body = new URLSearchParams({
      To: mobile,
      From: env.TWILIO_FROM_NUMBER,
      Body: `Your GUJAPPA Customer Portal OTP is ${otp}. It expires in ${env.OTP_EXPIRY_MINUTES} minutes. Do not share this code.`,
    });
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
    if (!res.ok) {
      throw new Error(`Twilio dispatch failed with status ${res.status}`);
    }
    return { delivered: true, provider: 'twilio' };
  }

  throw new Error(`Unsupported SMS provider: ${env.SMS_PROVIDER}`);
}
