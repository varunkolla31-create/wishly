import { fail, ok, readJson, route } from "@/lib/api/respond";
import { forwardReport, reportRepo } from "@/lib/repos/report";
import { REPORT_REASON_VALUES } from "@/lib/report-reasons";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { clientIp, hashIp } from "@/lib/security/unlock-guard";
import { z } from "zod";

export const runtime = "nodejs";

const LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;

const schema = z.object({
  pageUrl: z
    .string()
    .trim()
    .min(1)
    .max(2048)
    // Absolute http(s) URL only. The form accepts a pasted /w/… path and
    // resolves it client-side, so the server never has to guess an origin.
    .refine((value) => /^https?:\/\/\S+$/i.test(value), {
      message: "Enter the full page link, starting with http.",
    }),
  reason: z.enum(REPORT_REASON_VALUES as [string, ...string[]]),
  details: z.string().trim().max(2000).optional().or(z.literal("")),
  reporterEmail: z
    .string()
    .trim()
    .email()
    .max(160)
    .optional()
    .or(z.literal("")),
});

export function POST(request: Request) {
  return route(async () => {
    const gate = consumeRateLimit(
      `report:${hashIp(clientIp(request))}`,
      LIMIT,
      WINDOW_MS,
    );
    if (!gate.allowed) {
      const response = fail(
        429,
        "rate_limited",
        "That's a few too many reports. Try again in a few minutes.",
      );
      response.headers.set(
        "Retry-After",
        String(Math.max(1, Math.ceil(gate.retryAfterMs / 1000))),
      );
      return response;
    }

    const input = await readJson(request, schema);
    const record = await reportRepo().add({
      pageUrl: input.pageUrl,
      reason: input.reason as (typeof REPORT_REASON_VALUES)[number],
      details: input.details ? input.details : null,
      reporterEmail: input.reporterEmail ? input.reporterEmail : null,
    });

    // Mail is best-effort; the record already exists.
    await forwardReport(record).catch(() => undefined);

    return ok({ received: true, id: record.id });
  });
}
