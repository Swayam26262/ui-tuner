import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { Audit } from "@/models/Audit";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await params;

  await connectToDb();
  const audit = await Audit.findById(id).lean();
  if (!audit) return jsonError("Not found", 404);
  if (audit.userId.toString() !== user.id) return jsonError("Not found", 404);

  return Response.json({
    audit: {
      id: audit._id.toString(),
      status: audit.status,
      styleChoice: audit.styleChoice,
      imageUrl: audit.imageUrl,
      resultJson: audit.resultJson ?? null,
      rawAnalysis: audit.rawAnalysis ?? null,
      createdAt: audit.createdAt,
      updatedAt: audit.updatedAt,
    },
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await params;

  await connectToDb();
  const audit = await Audit.findById(id);
  if (!audit) return jsonError("Not found", 404);
  if (audit.userId.toString() !== user.id) return jsonError("Not found", 404);

  await audit.deleteOne();
  return Response.json({ ok: true });
}
