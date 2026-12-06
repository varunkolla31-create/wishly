"use client";

import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { REPORT_REASONS, type ReportReason } from "@/lib/report-reasons";

const inputClass =
  "min-h-12 w-full rounded-xl border border-hairline bg-canvas px-4 text-sm text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral";

/**
 * Turns a pasted value into an absolute URL the API will accept. Accepts a full
 * link, a `wishly-eta.vercel.app/w/...` host, or a bare `/w/...` path.
 */
function toAbsoluteUrl(raw: string): string {
  const value = raw.trim();
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("/")) return `${window.location.origin}${value}`;
  return `https://${value.replace(/^\/+/, "")}`;
}

export function ReportForm({ initialReference }: { initialReference: string }) {
  const [pageUrl, setPageUrl] = useState(initialReference);
  const [reason, setReason] = useState<ReportReason>("harassment");
  const [details, setDetails] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneId, setDoneId] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    if (!pageUrl.trim()) {
      setError("Add the link to the page you are reporting.");
      return;
    }
    if (
      reporterEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail.trim())
    ) {
      setError("That email address doesn't look right.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageUrl: toAbsoluteUrl(pageUrl),
          reason,
          details: details.trim(),
          reporterEmail: reporterEmail.trim(),
        }),
      });

      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        data?: { id?: string };
        error?: { message?: string };
      } | null;

      if (!response.ok || !body?.ok) {
        setError(
          body?.error?.message ??
            "Couldn't send that report. Please try again.",
        );
        return;
      }

      setDoneId(body.data?.id ?? "received");
    } catch {
      setError("Couldn't send that report. Check your connection and retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (doneId) {
    return (
      <div className="mt-8 rounded-card border border-hairline bg-sand p-6">
        <div className="flex items-center gap-2 text-ink">
          <CheckCircle2 aria-hidden="true" className="size-5 text-success" />
          <p className="text-base font-medium">Report received.</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Thank you — a person will review it. We keep the report reference{" "}
          <span className="font-medium text-ink">{doneId}</span> so you can quote
          it if you follow up.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => {
            setDoneId(null);
            setDetails("");
            setReporterEmail("");
          }}
        >
          Report another page
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      <div>
        <label htmlFor="report-url" className="block text-xs font-medium text-ink-muted">
          Page link
        </label>
        <input
          id="report-url"
          type="text"
          inputMode="url"
          value={pageUrl}
          onChange={(event) => setPageUrl(event.target.value)}
          placeholder="https://wishly-eta.vercel.app/w/abc123"
          className={`mt-1 ${inputClass}`}
          aria-describedby="report-url-help"
        />
        <p id="report-url-help" className="mt-1 text-xs leading-relaxed text-ink-muted">
          Paste the full link, or just the /w/… path.
        </p>
      </div>

      <div>
        <label htmlFor="report-reason" className="block text-xs font-medium text-ink-muted">
          Reason
        </label>
        <select
          id="report-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value as ReportReason)}
          className={`mt-1 ${inputClass}`}
        >
          {REPORT_REASONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="report-details" className="block text-xs font-medium text-ink-muted">
          Details (optional)
        </label>
        <textarea
          id="report-details"
          value={details}
          onChange={(event) => setDetails(event.target.value.slice(0, 2000))}
          rows={5}
          placeholder="What is wrong with this page?"
          className="mt-1 w-full rounded-card border border-hairline bg-canvas px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70"
        />
        <div className="mt-1 flex justify-end">
          <span className="text-xs text-ink-muted">{details.length}/2000</span>
        </div>
      </div>

      <div>
        <label htmlFor="report-email" className="block text-xs font-medium text-ink-muted">
          Your email (optional)
        </label>
        <input
          id="report-email"
          type="email"
          value={reporterEmail}
          onChange={(event) => setReporterEmail(event.target.value)}
          placeholder="you@example.com"
          className={`mt-1 ${inputClass}`}
        />
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          Only if you&apos;d like a reply. We don&apos;t add it to any list.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={submitting}>
        {submitting ? "Sending…" : "Send report"}
      </Button>

      <p className="text-xs leading-relaxed text-ink-muted">
        If the page is yours, you can delete it at any time — from your
        dashboard, or from the private manage link you got when you published.
        Deleting a wish removes its media and replies too.
      </p>
    </form>
  );
}
