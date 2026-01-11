import { nanoid } from "nanoid";
import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { analyzeScreenshot } from "@/lib/analysis";
import { generateSuggestions } from "@/lib/suggestions";
import { Audit } from "@/models/Audit";

export const runtime = "nodejs";

function asString(v: FormDataEntryValue | null) {
  return typeof v === "string" ? v : null;
}

function isImageMimeType(mime: string) {
  return mime === "image/png" || mime === "image/jpeg" || mime === "image/webp";
}

export async function GET() {
  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch {
    return jsonError("Unauthorized", 401);
  }

  await connectToDb();
  const audits = await Audit.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .select({ _id: 1, status: 1, styleChoice: 1, createdAt: 1 })
    .lean();

  return Response.json({
    audits: audits.map((a) => ({
      id: a._id.toString(),
      status: a.status,
      styleChoice: a.styleChoice,
      createdAt: a.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch {
    return jsonError("Unauthorized", 401);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return jsonError("Expected multipart/form-data", 415);
  }

  const form = await request.formData();
  const file = form.get("file");
  const styleChoice = asString(form.get("styleChoice")) ?? "default";

  if (!(file instanceof File)) {
    return jsonError("Missing file", 400);
  }

  if (!isImageMimeType(file.type)) {
    return jsonError("Unsupported file type", 400);
  }

  const maxBytes = 10 * 1024 * 1024;
  if (file.size > maxBytes) {
    return jsonError("File too large", 400);
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const imageDataBase64 = buffer.toString("base64");
  const imageUrl = `data:${file.type};base64,${imageDataBase64}`;

  await connectToDb();

  const audit = await Audit.create({
    userId: user.id,
    imageUrl,
    imageMimeType: file.type,
    imageDataBase64,
    styleChoice,
    status: "processing",
  });

  try {
    const rawAnalysis = await analyzeScreenshot(buffer, file.type);
    const resultJson = await generateSuggestions({ rawAnalysis, styleChoice });

    audit.status = "done";
    audit.rawAnalysis = rawAnalysis;
    audit.resultJson = resultJson;
    await audit.save();

    return Response.json({
      audit: {
        id: audit._id.toString(),
        status: audit.status,
        imageUrl: audit.imageUrl,
        resultJson: audit.resultJson,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Analysis failed";
    audit.status = "failed";
    audit.errorMessage = message;
    await audit.save();

    return Response.json(
      {
        audit: {
          id: audit._id.toString(),
          status: audit.status,
        },
        error: message,
        requestId: nanoid(),
      },
      { status: 500 }
    );
  }
}
