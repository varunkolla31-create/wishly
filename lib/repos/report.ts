import "server-only";
import { dbDriver } from "@/lib/env";
import { query } from "@/lib/db/postgres";
import { collectionPath } from "@/lib/storage/paths";
import { JsonCollection } from "@/lib/storage/json-collection";
import { sendEmail } from "@/lib/email";
import { contactEmail, grievanceEmail } from "@/lib/config-public";
import type { ReportReason } from "@/lib/report-reasons";

/**
 * Abuse reports.
 *
 * A report carries the page URL, a reason, optional details and an optional
 * reporter address. Nothing else is stored — no IP (the limiter hashes it),
 * no user agent. Reports are also emailed to the configured grievance address
 * when a mail provider exists, so an unread table never hides a real problem.
 */

export type { ReportReason };
export { REPORT_REASONS, REPORT_REASON_VALUES } from "@/lib/report-reasons";

export interface ReportRecord {
  id: string;
  pageUrl: string;
  reason: ReportReason;
  details: string | null;
  reporterEmail: string | null;
  createdAt: string;
  status: "open" | "reviewed" | "actioned";
}

interface ReportRepo {
  add(input: Omit<ReportRecord, "id" | "createdAt" | "status">): Promise<ReportRecord>;
  count(): Promise<number>;
}

function reportId(): string {
  return `rep_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

class PostgresReportRepo implements ReportRepo {
  async add(
    input: Omit<ReportRecord, "id" | "createdAt" | "status">,
  ): Promise<ReportRecord> {
    const record: ReportRecord = {
      ...input,
      id: reportId(),
      createdAt: new Date().toISOString(),
      status: "open",
    };
    await query(
      `INSERT INTO abuse_reports
        (id, page_url, reason, details, reporter_email, created_at, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        record.id,
        record.pageUrl,
        record.reason,
        record.details,
        record.reporterEmail,
        record.createdAt,
        record.status,
      ],
    );
    return record;
  }

  async count(): Promise<number> {
    const { rows } = await query<{ n: string }>(
      `SELECT count(*)::text AS n FROM abuse_reports`,
    );
    return Number(rows[0]?.n ?? "0");
  }
}

class FileReportRepo implements ReportRepo {
  private readonly collection: JsonCollection<ReportRecord>;

  constructor() {
    this.collection = new JsonCollection<ReportRecord>(
      collectionPath("abuse-reports"),
    );
  }

  async add(
    input: Omit<ReportRecord, "id" | "createdAt" | "status">,
  ): Promise<ReportRecord> {
    return this.collection.mutate<ReportRecord>((items) => {
      const record: ReportRecord = {
        ...input,
        id: reportId(),
        createdAt: new Date().toISOString(),
        status: "open",
      };
      return { items: [...items, record], result: record };
    });
  }

  async count(): Promise<number> {
    return (await this.collection.read()).length;
  }
}

let cached: ReportRepo | null = null;

export function reportRepo(): ReportRepo {
  if (cached) return cached;
  cached =
    dbDriver() === "postgres" ? new PostgresReportRepo() : new FileReportRepo();
  return cached;
}

/** Test seam, mirroring the notify repo. */
export function resetReportRepo(): void {
  cached = null;
}

/**
 * Best-effort mail to the operator. Never throws and never blocks the response
 * on a mail provider; the record is the source of truth.
 */
export async function forwardReport(record: ReportRecord): Promise<void> {
  const to = grievanceEmail() ?? contactEmail();
  if (!to) return;

  await sendEmail({
    to,
    subject: `Wishly report: ${record.reason}`,
    text: [
      `Page: ${record.pageUrl}`,
      `Reason: ${record.reason}`,
      record.details ? `Details: ${record.details}` : "Details: (none)",
      `Reporter: ${record.reporterEmail ?? "(not provided)"}`,
      `Report id: ${record.id}`,
      `Received: ${record.createdAt}`,
    ].join("\n"),
  });
}
