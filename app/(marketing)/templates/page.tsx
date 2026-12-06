import type { Metadata } from "next";
import Link from "next/link";
import { PhotoPreviewBar } from "@/components/marketing/photo-preview-bar";
import { ReelsTabs } from "@/components/marketing/reels-tabs";
import { TemplatePreview } from "@/components/marketing/template-preview";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { TEMPLATES } from "@/lib/catalog/templates";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "3D reels",
  description:
    "10 scenes × 15 moods. Browse every 3D memory reel, or open the workbench to put your own photos in one and export a silent 9:16 video.",
  path: "/templates",
});

export default async function ReelsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; reel?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab = tab === "workbench" ? "workbench" : "catalog";

  return (
    <>
      <PhotoPreviewBar />

      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 lg:pt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
          3D reels
        </p>
        <h1 className="mt-3 max-w-3xl font-serif text-5xl italic leading-[1.05] text-ink sm:text-6xl">
          Your photos, in a little world.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">
          10 scenes × 15 moods. Browse the catalog to find a look, then open the
          workbench to put your own photos inside it and export a silent 9:16
          reel. Same place, two ways to work.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
          The workbench never uploads anything — photos stay in your browser. A
          wish page is different: when you publish it, its photos are stored on
          our servers so the receiver can open it anywhere.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/create" size="lg">
            Create a wish
          </ButtonLink>
          <ButtonLink href="#reels" variant="outline" size="lg">
            See the catalog
          </ButtonLink>
        </div>
      </section>

      <section id="reels" className="scroll-mt-40 border-t border-hairline">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <Reveal>
            <ReelsTabs initialTab={initialTab} />
          </Reveal>
        </div>
      </section>

      <section id="page-templates" className="scroll-mt-40 border-t border-hairline bg-sand">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Interactive pages
          </p>
          <h2 className="mt-3 max-w-2xl font-serif text-3xl italic leading-tight text-ink sm:text-4xl">
            How they open the wish.
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
            Four interactive page templates sit on top of any reel: blow out
            birthday candles, break a wax seal, watch a bouquet bloom under the
            stars, or turn the pages of a keepsake book.
          </p>

          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {TEMPLATES.filter((template) => template.experience).map((template) => (
              <li key={template.id}>
                <Link
                  href={`/create?template=${template.id}`}
                  className="group block rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                >
                  <TemplatePreview
                    template={template}
                    className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
                  />
                  <span className="mt-2 block text-sm font-medium text-ink">
                    {template.name}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                    {template.tagline}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-hairline bg-sand">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-serif text-3xl italic leading-tight text-ink">
              Calm is a design decision.
            </h2>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-ink-muted">
              Get well soon, sorry and remembrance pages use the reflective 3D
              scene: slow water, candlelight, no confetti. Because some days need
              a quiet room, not a party.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              "No confetti on calm scenes",
              "Reduced motion respected",
              "Native 3D, no third-party editor",
            ].map((item) => (
              <span
                key={item}
                className="rounded-full border border-hairline bg-surface px-4 py-2 text-sm text-ink"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
