import type { MetalRateSettings } from "./types";

export type RateNotificationEvent =
  | "new_daily_rate"
  | "intraday_change"
  | "pending_approval"
  | "api_failure"
  | "abnormal_movement";

export async function dispatchRateNotification(
  settings: MetalRateSettings,
  event: RateNotificationEvent,
  subject: string,
  message: string
): Promise<boolean> {
  const shouldSend =
    (event === "new_daily_rate" && settings.notify_on_daily_rate) ||
    (event === "intraday_change" && settings.notify_on_intraday_change) ||
    (event === "pending_approval" && settings.notify_on_pending_approval) ||
    (event === "api_failure" && settings.notify_on_api_failure) ||
    (event === "abnormal_movement" && settings.notify_on_abnormal_movement);

  if (!shouldSend) return false;

  let sent = false;

  // 1. Email via Resend (server-side only)
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = settings.notification_email || process.env.ADMIN_ALERT_EMAIL;
  if (resendKey && toEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "rates@vyshakhjewellers.com",
          to: [toEmail],
          subject: `[Vyshakh Jewellers] ${subject}`,
          text: message,
        }),
      });
      if (res.ok) sent = true;
    } catch {
      // Do not throw from notification failure
    }
  }

  // 2. WhatsApp Business Cloud API (server-side only)
  const waToken = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const waTo = settings.whatsapp_alert_number;
  if (waToken && waPhoneId && waTo) {
    try {
      const cleanTo = waTo.replace(/[^\d]/g, "");
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${waPhoneId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${waToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: cleanTo,
            type: "text",
            text: { body: `Vyshakh Jewellers Rate Alert:\n${subject}\n\n${message}` },
          }),
        }
      );
      if (res.ok) sent = true;
    } catch {
      // Do not throw from notification failure
    }
  }

  return sent;
}
