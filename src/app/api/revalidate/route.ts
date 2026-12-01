import { revalidatePath, revalidateTag } from "next/cache";
import { CMS_TAG } from "@/lib/cms-runtime";

/**
 * Called by WordPress (Al-Imran CMS plugin) after content is saved:
 *   POST /api/revalidate   header  x-cms-secret: <CMS_REVALIDATE_SECRET>
 * Expires the cached WordPress feed and every page, so the next visit renders the new content.
 */
export async function POST(request: Request) {
  const secret = process.env.CMS_REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-cms-secret") !== secret) {
    return Response.json({ revalidated: false, message: "Not allowed" }, { status: 401 });
  }
  revalidateTag(CMS_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ revalidated: true, now: Date.now() });
}
