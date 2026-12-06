import { HttpError, ok, readJson, route } from "@/lib/api/respond";
import { contributionRepo } from "@/lib/repos/index";
import { isManageToken } from "@/lib/security/manage-token";
import { wishByManageToken } from "@/lib/wishes/anonymous";
import { z } from "zod";

export const runtime = "nodejs";

const patchSchema = z.object({
  contributionId: z.string().min(1).max(80),
  status: z.enum(["approved", "pending", "hidden"]),
});

/**
 * Approve, hide or restore a contribution from the anonymous creator's manage
 * page. Authorised by the manage token, so a creator without an account can
 * still moderate what friends added — the same capability the dashboard offers
 * a signed-in sender.
 */
export function PATCH(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  return route(async () => {
    const { token } = await context.params;
    if (!isManageToken(token)) {
      throw new HttpError(404, "not_found", "That manage link isn't valid.");
    }
    const wish = await wishByManageToken(token);
    if (!wish) {
      throw new HttpError(404, "not_found", "That manage link isn't valid.");
    }

    const input = await readJson(request, patchSchema);
    const updated = await contributionRepo().updateStatus(
      wish.wishId,
      input.contributionId,
      input.status,
    );
    if (!updated) {
      throw new HttpError(404, "not_found", "That contribution was not found.");
    }

    return ok({ contributionId: updated.contributionId, status: updated.status });
  });
}

export function DELETE(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  return route(async () => {
    const { token } = await context.params;
    if (!isManageToken(token)) {
      throw new HttpError(404, "not_found", "That manage link isn't valid.");
    }
    const wish = await wishByManageToken(token);
    if (!wish) {
      throw new HttpError(404, "not_found", "That manage link isn't valid.");
    }

    const contributionId = new URL(request.url).searchParams.get("id");
    if (!contributionId) {
      throw new HttpError(400, "missing_id", "Which contribution?");
    }

    const deleted = await contributionRepo().delete(wish.wishId, contributionId);
    if (!deleted) {
      throw new HttpError(404, "not_found", "That contribution was not found.");
    }

    return ok({ deleted: true });
  });
}
