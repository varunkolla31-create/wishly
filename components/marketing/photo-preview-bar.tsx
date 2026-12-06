"use client";

import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { MAX_PHOTOS, usePhotoPreview } from "@/src/context/PhotoPreviewContext";
import { SAMPLE_PHOTOS } from "@/src/components/three-memory/catalog";

/** How many demo photos every reel falls back to before the first upload. */
const SAMPLE_COUNT = Math.min(5, SAMPLE_PHOTOS.length);

export function PhotoPreviewBar() {
  const { photos, hasUploads, addFiles, clear } = usePhotoPreview();
  const displayPhotos = hasUploads ? photos : [];

  return (
    <div className="sticky top-16 z-30 border-b border-hairline bg-canvas/95 shadow-[0_1px_0_0_var(--hairline)] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2 sm:gap-3 sm:px-6 sm:py-3">
        <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-ink px-3.5 text-xs font-medium text-canvas transition-opacity hover:opacity-90 sm:px-4 sm:text-sm">
          <ImagePlus aria-hidden="true" className="size-4 shrink-0" />
          <span className="hidden sm:inline">Upload photos (3–10)</span>
          <span className="sm:hidden">Upload photos</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(event) => {
              if (event.target.files) void addFiles(event.target.files);
              event.target.value = "";
            }}
          />
        </label>

        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          {displayPhotos.slice(0, MAX_PHOTOS).map((photo, index) => (
            <Image
              key={`${photo.slice(-24)}-${index}`}
              src={photo}
              alt=""
              width={44}
              height={56}
              unoptimized
              className="h-14 w-11 shrink-0 rounded-md border border-hairline object-cover"
            />
          ))}
          {displayPhotos.length === 0 ? (
            <span className="hidden text-xs text-ink-muted sm:inline">
              Add photos once and every reel below updates instantly.
            </span>
          ) : null}
        </div>

        <span className="hidden text-xs text-ink-muted sm:inline">
          {hasUploads
            ? `${displayPhotos.length}/${MAX_PHOTOS} uploaded · live in every reel`
            : `0/${MAX_PHOTOS} uploaded · using ${SAMPLE_COUNT} demo photos`}
        </span>

        {hasUploads ? (
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-hairline px-3 text-xs font-medium text-ink transition-colors hover:bg-hover"
          >
            <X aria-hidden="true" className="size-3.5" />
            Reset
          </button>
        ) : null}
      </div>
    </div>
  );
}
