"use client";

import { Check, Copy, Printer, Share2, Video } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DownloadCardButton } from "@/components/keepsake/download-card-button";
import { DownloadGiftTagButton } from "@/components/keepsake/download-gift-tag-button";
import { Button, ButtonLink } from "@/components/ui/button";

const shareClass =
  "inline-flex min-h-12 items-center gap-2 rounded-full border border-hairline bg-canvas px-5 text-sm font-medium text-ink transition-colors hover:bg-hover";

export function PublishSuccess({
  wishId,
  title,
  password,
  occasionName,
  hint,
  shareUrl,
  manageUrl,
  contributorUrl,
  expiresAt,
  guest = false,
}: {
  wishId: string;
  title: string;
  password: string | null;
  occasionName?: string | null;
  hint?: string | null;
  shareUrl?: string;
  /** One-time manage link for a creator who published without signing in. */
  manageUrl?: string;
  /** Link friends use to add a photo + note; approve from the manage page. */
  contributorUrl?: string | null;
  expiresAt?: string | null;
  guest?: boolean;
}) {
  const [origin, setOrigin] = useState("");
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState<
    "link" | "password" | "manage" | "contributor" | null
  >(null);

  useEffect(() => {
    const base = window.location.origin;
    setOrigin(base);
    const finalUrl = shareUrl || `${base}/w/${wishId}`;

    void import("qrcode")
      .then(({ toDataURL }) =>
        toDataURL(finalUrl, {
          margin: 1,
          width: 480,
          color: { dark: "#1C1B1A", light: "#FFFFFF" },
        }),
      )
      .then(setQr)
      .catch(() => setQr(null));
  }, [wishId, shareUrl]);

  const url = shareUrl || (origin ? `${origin}/w/${wishId}` : "");
  const shareTitle = title || "A wish for you";

  async function copy(value: string, which: "link" | "password" | "manage" | "contributor") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      toast.success("Copied");
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      toast.error("Couldn't copy that.");
    }
  }

  async function share() {
    const text = password
      ? `${shareTitle} — ${url}\nPassword: ${password}`
      : `${shareTitle} — ${url}`;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareTitle, text, url });
        return;
      } catch {
        return;
      }
    }

    await copy(url, "link");
  }

  async function shareInstagram() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        return;
      } catch {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied — paste it into Instagram.");
    } catch {
      toast.error("Couldn't copy the link.");
      return;
    }

    window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
  }

  const shareDetails = [
    password ? `Password: ${password}` : "",
    hint?.trim() ? `Hint: ${hint.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const shareText = `${shareTitle} — ${url}${shareDetails ? `\n${shareDetails}` : ""}`;

  return (
    <main className="mx-auto max-w-2xl px-1 py-2 sm:px-0">
      <div className="rounded-card border border-hairline bg-surface p-6 shadow-soft sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-ink">
          <Check aria-hidden="true" className="size-3.5 text-success" />
          Published
        </span>

        <h1 className="mt-4 font-serif text-4xl italic leading-tight text-ink">
          It&apos;s live.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Send the link and the password separately. That little bit of friction
          is the point.
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="published-link"
              className="text-xs font-medium text-ink-muted"
            >
              Link
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="published-link"
                readOnly
                value={url}
                onFocus={(event) => event.currentTarget.select()}
                className="min-h-12 min-w-0 flex-1 rounded-full border border-hairline bg-canvas px-4 text-sm text-ink"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => copy(url, "link")}
                disabled={!url}
              >
                {copied === "link" ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Copy aria-hidden="true" className="size-4" />
                )}
                Copy
              </Button>
            </div>
          </div>

          <div>
            <label
              htmlFor="published-password"
              className="text-xs font-medium text-ink-muted"
            >
              Password
            </label>
            {password ? (
              <>
                <div className="mt-1 flex gap-2">
                  <input
                    id="published-password"
                    readOnly
                    value={password}
                    onFocus={(event) => event.currentTarget.select()}
                    className="min-h-12 min-w-0 flex-1 rounded-full border border-hairline bg-canvas px-4 text-sm text-ink"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => copy(password, "password")}
                  >
                    {copied === "password" ? (
                      <Check aria-hidden="true" className="size-4" />
                    ) : (
                      <Copy aria-hidden="true" className="size-4" />
                    )}
                    Copy
                  </Button>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  Send this in a different message from the link.
                </p>
              </>
            ) : (
              <p className="mt-1 rounded-media bg-sand px-4 py-3 text-xs text-ink-muted">
                Your password is set. Share the one you chose — we can&apos;t
                read it back.
              </p>
            )}
          </div>
        </div>

        {manageUrl ? (
          <div className="mt-6 rounded-card border border-coral/30 bg-sand p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-coral-strong">
              Save this manage link
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink">
              You published without signing in, so this link is the only way
              back. It can view the wish and delete it — and we can&apos;t show
              it again.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                id="published-manage"
                readOnly
                aria-label="Manage link"
                value={manageUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="min-h-12 min-w-0 flex-1 rounded-full border border-hairline bg-canvas px-4 text-sm text-ink"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => copy(manageUrl, "manage")}
              >
                {copied === "manage" ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Copy aria-hidden="true" className="size-4" />
                )}
                Copy
              </Button>
            </div>
            <a
              href={manageUrl}
              className="mt-2 inline-block text-xs font-medium text-coral-strong hover:text-coral-hover"
            >
              Open my manage page →
            </a>
            {expiresAt ? (
              <p className="mt-2 text-xs text-ink-muted">
                This wish expires on{" "}
                {new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "long",
                }).format(new Date(expiresAt))}
                .
              </p>
            ) : null}
          </div>
        ) : null}

        {contributorUrl ? (
          <div className="mt-6 rounded-card border border-hairline bg-sand p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
              Friends can add to it
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink">
              Share this link. Friends add a photo and a short note — no sign-in —
              and nothing appears until you approve it on your manage page.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                readOnly
                aria-label="Contributor link"
                value={contributorUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="min-h-12 min-w-0 flex-1 rounded-full border border-hairline bg-canvas px-4 text-xs text-ink"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => copy(contributorUrl, "contributor")}
              >
                {copied === "contributor" ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Copy aria-hidden="true" className="size-4" />
                )}
                Copy
              </Button>
            </div>
          </div>
        ) : null}

        <div className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">
            Share it
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Choose an app, or copy the link above.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noreferrer"
              className={shareClass}
            >
              Share on WhatsApp
            </a>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareTitle)}`}
              target="_blank"
              rel="noreferrer"
              className={shareClass}
            >
              Telegram
            </a>
            <button type="button" onClick={shareInstagram} className={shareClass}>
              Instagram
            </button>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
              target="_blank"
              rel="noreferrer"
              className={shareClass}
            >
              Facebook
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(url)}`}
              target="_blank"
              rel="noreferrer"
              className={shareClass}
            >
              X
            </a>
            <a
              href={`mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareText)}`}
              className={shareClass}
            >
              Email
            </a>
            <a
              href={`sms:?&body=${encodeURIComponent(shareText)}`}
              className={shareClass}
            >
              SMS
            </a>
            <button type="button" onClick={share} className={shareClass}>
              <Share2 aria-hidden="true" className="size-4" />
              More apps
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {guest ? null : (
            <a
              href={`/dashboard/wishes/${wishId}/card`}
              className={shareClass}
            >
              <Printer aria-hidden="true" className="size-4" />
              Print card
            </a>
          )}
          <DownloadCardButton
            title={shareTitle}
            occasionName={occasionName}
            url={url}
            qrDataUrl={qr ?? ""}
            hint={hint}
            filename={`wishly-card-${wishId}.png`}
            label="Download card"
          />
          <DownloadGiftTagButton
            title={shareTitle}
            hint={hint}
            url={url}
            qrDataUrl={qr ?? ""}
            filename="wishly-gift-card.png"
            label="Download Printable QR Gift Tag (PNG)"
          />
          <a
            href="/templates?tab=workbench"
            target="_blank"
            rel="noreferrer"
            className={shareClass}
          >
            <Video aria-hidden="true" className="size-4" />
            Make a 3D reel
          </a>
        </div>

        <div className="mt-8 flex items-center gap-4 rounded-media border border-hairline p-4">
          {qr ? (
            <Image
              src={qr}
              alt="QR code for the wish link"
              width={120}
              height={120}
              unoptimized
              className="rounded-media border border-hairline"
            />
          ) : (
            <div className="size-[120px] animate-pulse rounded-media bg-sand" />
          )}
          <div>
            <p className="text-sm font-medium text-ink">Scan to open</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Works from a printed card or another phone. The password is still
              required.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {guest ? (
            <ButtonLink href="/create" variant="outline">
              Make another wish
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/dashboard">Back to dashboard</ButtonLink>
              <ButtonLink
                href={`/dashboard/wishes/${wishId}/edit`}
                variant="outline"
              >
                Keep editing
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
