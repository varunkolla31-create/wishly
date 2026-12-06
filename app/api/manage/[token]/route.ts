import { HttpError, ok, route } from "@/lib/api/respond";
import { contributionRepo } from "@/lib/repos/index";
import { isManageToken } from "@/lib/security/manage-token";
import { wishByManageToken } from "@/lib/wishes/anonymous";
import { deleteWishCascade } from "@/lib/wishes/delete";
import { mediaProxyUrl } from "@/lib/media/read-url";
import { mediaKindFromKey } from "@/lib/media/validate";
import { isPublished } from "@/lib/wishes/public";

export const runtime = "nodejs";

interface ManageContribution {
  contributionId: string;
  contributorName: string;
  type: string;
  text: string | null;
  status: string;
  mediaUrl: string | null;
  mediaKind: string | null;
}

interface ManageView {
  wishId: string;
  title: string;
  status: string;
  published: boolean;
  createdAt: string;
  expiresAt: string | null;
  shareUrl: string;
  views: number;
  opened: boolean;
  hasPassword: boolean;
  contributorUrl: string | null;
  contributions: ManageContribution[];
}

function origin(request: Request): string {
  return new URL(request.url).origin;
}

function requireToken(value: string): string {
  if (!isManageToken(value)) {
    throw new HttpError(404, "not_found", "That manage link isn't valid.");
  }
  return value;
}

export function GET(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  return route(async () => {
    const { token } = await context.params;
    const wish = await wishByManageToken(requireToken(token));

    if (!wish) {
      throw new HttpError(404, "not_found", "That manage link isn't valid.");
    }

    const contributions =
      wish.mode === "group"
        ? await contributionRepo().listByWish(wish.wishId)
        : [];

    const view: ManageView = {
      wishId: wish.wishId,
      title: wish.title || wish.receiverName || "Untitled wish",
      status: wish.status,
      published: isPublished(wish),
      createdAt: wish.createdAt,
      expiresAt: wish.expiresAt,
      shareUrl: `${origin(request)}/w/${wish.wishId}`,
      views: wish.views,
      opened: wish.openedAt !== null,
      hasPassword: wish.passwordHash !== null,
      contributorUrl: wish.contributorToken
        ? `${origin(request)}/c/${wish.contributorToken}`
        : null,
      contributions: contributions.map((item) => ({
        contributionId: item.contributionId,
        contributorName: item.contributorName,
        type: item.type,
        text: item.text,
        status: item.status,
        mediaUrl: item.mediaKey
          ? mediaProxyUrl(item.mediaKey, wish.passwordVersion)
          : null,
        mediaKind: item.mediaKey ? mediaKindFromKey(item.mediaKey) : null,
      })),
    };

    const response = ok(view);
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  });
}

export function DELETE(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  return route(async () => {
    const { token } = await context.params;
    const wish = await wishByManageToken(requireToken(token));

    if (!wish) {
      throw new HttpError(404, "not_found", "That manage link isn't valid.");
    }

    // Same cascade the dashboard uses: contributions, replies, then every
    // media object, then the row.
    await deleteWishCascade(wish);

    return ok({ deleted: true });
  });
}
