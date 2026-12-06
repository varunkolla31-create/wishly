"use client";

import { lazy, Suspense } from "react";
import type {
  ExperienceContent,
  ExperienceRegistry,
} from "@/components/experience/types";
import type { InteractiveExperienceId } from "@/lib/catalog/types";

/**
 * Heavy interactive templates are code-split so a wish that uses the classic
 * letter layout never downloads the cake, scrapbook, bouquet or flipbook.
 */
const CakeCelebration = lazy(() =>
  import("@/components/experience/cake-celebration").then((module) => ({
    default: module.CakeCelebration,
  })),
);
const LoveScrapbook = lazy(() =>
  import("@/components/experience/love-scrapbook").then((module) => ({
    default: module.LoveScrapbook,
  })),
);
const StarryBouquet = lazy(() =>
  import("@/components/experience/starry-bouquet").then((module) => ({
    default: module.StarryBouquet,
  })),
);
const FlipbookKeepsake = lazy(() =>
  import("@/components/experience/flipbook-keepsake").then((module) => ({
    default: module.FlipbookKeepsake,
  })),
);

const REGISTRY: ExperienceRegistry = {
  "cake-celebration": CakeCelebration,
  "love-scrapbook": LoveScrapbook,
  "starry-bouquet": StarryBouquet,
  "flipbook-keepsake": FlipbookKeepsake,
};

function ExperienceFallback() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4">
      <div className="h-8 w-8 animate-pulse rounded-full bg-sand" aria-label="Loading" />
    </div>
  );
}

export function ExperienceRenderer({
  experience,
  content,
}: {
  experience: InteractiveExperienceId;
  content: ExperienceContent;
}) {
  const Component = REGISTRY[experience];
  return (
    <Suspense fallback={<ExperienceFallback />}>
      <Component content={content} />
    </Suspense>
  );
}
