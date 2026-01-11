import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { analyzeScreenshot } from "@/lib/analysis";
import { generateSuggestions } from "@/lib/suggestions";
import { Audit } from "@/models/Audit";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const styleChoice =
    typeof body?.styleChoice === "string" ? body.styleChoice : "default";

  await connectToDb();
  const audit = await Audit.findById(id);
  if (!audit) return jsonError("Not found", 404);
  if (audit.userId.toString() !== user.id) return jsonError("Not found", 404);

  let rawAnalysis = audit.rawAnalysis as unknown;
  if (!rawAnalysis) {
    if (!audit.imageDataBase64 || !audit.imageMimeType) {
      return jsonError("Missing cached image", 400);
    }
    const buf = Buffer.from(audit.imageDataBase64, "base64");
    rawAnalysis = await analyzeScreenshot(buf, audit.imageMimeType);
    audit.rawAnalysis = rawAnalysis;
  }

  try {
    const resultJson = await generateSuggestions({
      rawAnalysis: rawAnalysis as never,
      styleChoice,
    });

    audit.styleChoice = styleChoice;
    audit.status = "done";
    audit.resultJson = resultJson;
    await audit.save();

    return Response.json({
      audit: {
        id: audit._id.toString(),
        status: audit.status,
        styleChoice: audit.styleChoice,
        imageUrl: audit.imageUrl,
        resultJson: audit.resultJson,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Suggestion generation failed";
    audit.status = "failed";
    audit.errorMessage = message;
    await audit.save();
    return Response.json({ error: message }, { status: 500 });
  }
}
