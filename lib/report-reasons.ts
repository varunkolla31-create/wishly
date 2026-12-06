/**
 * Report reasons, kept in a module with no `server-only` import so the form can
 * render them and the API route can validate against the same list.
 */
export type ReportReason =
  | "harassment"
  | "impersonation"
  | "non_consensual"
  | "private_info"
  | "spam"
  | "other";

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "harassment", label: "Harassment or threats" },
  { value: "impersonation", label: "Impersonating someone" },
  { value: "non_consensual", label: "Shared without consent" },
  { value: "private_info", label: "Reveals private information" },
  { value: "spam", label: "Spam or a scam" },
  { value: "other", label: "Something else" },
];

export const REPORT_REASON_VALUES = REPORT_REASONS.map((item) => item.value);
