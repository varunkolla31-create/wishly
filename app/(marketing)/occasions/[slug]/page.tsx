import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OccasionIcon } from "@/components/marketing/occasion-icon";
import { TemplateCard } from "@/components/marketing/template-card";
import { TemplatePreview } from "@/components/marketing/template-preview";
import { ButtonLink } from "@/components/ui/button";
import { getOccasion, OCCASIONS } from "@/lib/catalog/occasions";
import { demoWishesFor } from "@/lib/demo/wishes";
import { getTemplate, TEMPLATES } from "@/lib/catalog/templates";
import type { TemplateDefinition } from "@/lib/catalog/types";
import { pageMetadata } from "@/lib/seo";

interface OccasionPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return OCCASIONS.map((occasion) => ({ slug: occasion.slug }));
}

export async function generateMetadata({
  params,
}: OccasionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const occasion = getOccasion(slug);
  if (!occasion) return { title: "Occasion not found" };

  return pageMetadata({
    title: occasion.seoTitle,
    description: occasion.seoDescription,
    path: `/occasions/${occasion.slug}`,
  });
}

function requireTemplate(id: string): TemplateDefinition {
  const template = getTemplate(id);
  if (!template) throw new Error(`Unknown template: ${id}`);
  return template;
}

export default async function OccasionPage({ params }: OccasionPageProps) {
  const { slug } = await params;
  const occasion = getOccasion(slug);
  if (!occasion) notFound();

  const defaultTemplate = requireTemplate(occasion.defaultTemplateId);
  const article = /^[aeiou]/i.test(occasion.name) ? "An" : "A";
  const demos = demoWishesFor(occasion.slug);
  const companionTemplates = TEMPLATES.filter(
    (template) =>
      template.id !== defaultTemplate.id && template.tone === defaultTemplate.tone,
  ).slice(0, 2);
  const relatedOccasions = OCCASIONS.filter(
    (item) => item.slug !== occasion.slug,
  ).slice(0, 8);

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 lg:pt-20">
        <Link
          href="/occasions"
          className="text-sm text-ink-muted transition-colors hover:text-ink"
        >
          ← All occasions
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="max-w-xl">
            <span className="flex size-12 items-center justify-center rounded-full bg-sand text-ink">
              <OccasionIcon icon={occasion.icon} className="size-6" />
            </span>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
              {occasion.tone === "calm" ? "A quieter page" : "Make it a moment"}
            </p>
 <h1 className="mt-3 text-hero text-ink">
              {article} {occasion.name.toLowerCase()} wish they can unlock.
            </h1>
            <p className="mt-5 text-body text-ink-muted">
              {occasion.blurb}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink
                href={`/create?occasion=${occasion.slug}`}
                size="lg"
              >
                Create a {occasion.name.toLowerCase()} wish
              </ButtonLink>
              <ButtonLink href="/templates" variant="outline" size="lg">
                Browse 3D reels
              </ButtonLink>
            </div>
            {occasion.tone === "calm" ? (
              <p className="mt-5 text-sm text-ink-muted">
                Calm motion, soft colors, no confetti.
              </p>
            ) : null}

            {demos.length > 0 ? (
              <div className="mt-6 rounded-card border border-hairline bg-sand px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Open a live demo first
                </p>
                <ul className="mt-2 space-y-2">
                  {demos.map((demo) => (
                    <li key={demo.id}>
                      <Link
                        href={`/w/${demo.id}`}
                        className="flex flex-wrap items-center gap-2 text-sm text-ink transition-colors hover:text-coral-strong"
                      >
                        <span className="font-medium underline underline-offset-4">
                          {demo.demoLabel ?? demo.title}
                        </span>
                        <span className="text-caption text-ink-muted">
                          {demo.demoBlurb}
                        </span>
                        <span className="rounded-full bg-gold/25 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                          Password: {demo.password}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div>
            {companionTemplates.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                <TemplatePreview
                  template={defaultTemplate}
                  title={occasion.sample.title}
                  className="col-span-2"
                />
                <div className="grid gap-3">
                  {companionTemplates.map((template) => (
                    <TemplatePreview
                      key={template.id}
                      template={template}
                      title={template.name}
                      className="text-sm"
                    />
                  ))}
                </div>
              </div>
            ) : (
              <TemplatePreview
                template={defaultTemplate}
                title={occasion.sample.title}
                className="mx-auto max-w-sm"
              />
            )}
            <p className="mt-4 text-center text-sm italic text-ink-muted">
              {occasion.sample.note}
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-hairline bg-sand">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Prompts to start you off
            </p>
 <h2 className="mt-3 text-subhead text-ink">
              Not sure what to say?
            </h2>
            <ul className="mt-6 space-y-3">
              {occasion.prompts.map((prompt) => (
                <li
                  key={prompt}
                  className="rounded-card border border-hairline bg-surface px-5 py-4 text-caption text-ink"
                >
                  {prompt}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
              How it works
            </p>
            <ol className="mt-6 space-y-4">
              {[
                "Choose this occasion and a 3D reel.",
                "Add your message, photos, music, and a password.",
                "Share the link and the password. They unlock the rest.",
              ].map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-medium text-canvas">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-caption text-ink-muted">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
            <ButtonLink
              href={`/create?occasion=${occasion.slug}`}
              className="mt-6"
            >
              Start a draft
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
 <h2 className="text-subhead text-ink">
              More page looks for this tone
            </h2>
            <p className="mt-2 max-w-xl text-caption text-ink-muted">
              {occasion.tone === "calm"
                ? `Slow light and no confetti, tuned for ${occasion.name.toLowerCase()}.`
                : `Warmer, louder looks that still suit ${occasion.name.toLowerCase()}.`}{" "}
              {occasion.sample.altTitle}
            </p>
          </div>
          <Link
            href="/templates"
            className="text-sm font-medium text-coral-strong hover:text-coral-hover"
          >
            All 3D reels →
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-3">
          {[defaultTemplate, ...companionTemplates].map((template, index) => (
            <div key={template.id}>
              <TemplateCard template={template} />
              <p className="mt-2 text-caption text-ink-muted">
                {index === 0
                  ? `${occasion.sample.altTitle} Suits ${occasion.name.toLowerCase()} best.`
                  : `${template.tagline} A quieter alternate for ${occasion.name.toLowerCase()}.`}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
          Other occasions
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {relatedOccasions.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/occasions/${item.slug}`}
                className="inline-flex min-h-10 items-center rounded-full border border-hairline bg-surface px-4 text-sm text-ink transition-colors hover:bg-hover"
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
