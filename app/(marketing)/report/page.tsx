import type { Metadata } from "next";
import { ReportForm } from "@/components/marketing/report-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Report a page",
    description:
      "Report a Wishly page that is harassing, impersonating someone, or sharing content without consent.",
    path: "/report",
  }),
  robots: { index: false, follow: false },
};

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ wish?: string }>;
}) {
  const { wish } = await searchParams;
  const reference = typeof wish === "string" ? wish.slice(0, 80) : "";

  return (
    <article className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
        Report
      </p>
      <h1 className="mt-3 font-serif text-4xl italic leading-tight text-ink sm:text-5xl">
        Report a page.
      </h1>
      <p className="mt-5 text-base leading-relaxed text-ink-muted">
        If a wish page is harassing, impersonating someone, or sharing content
        without consent, tell us. Include the link if you have it.
      </p>

      {reference ? (
        <p className="mt-4 rounded-media bg-sand px-4 py-3 text-xs text-ink-muted">
          Reference: {reference}
        </p>
      ) : null}

      <ReportForm initialReference={reference} />
    </article>
  );
}
