import { z } from "zod";
import { connectToDb } from "@/lib/db";
import { requireAuthenticatedUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { User } from "@/models/User";

export const runtime = "nodejs";

const SettingsSchema = z.object({
  defaultStyle: z.string().min(1).optional(),
  brandColors: z
    .object({
      primary: z.string().min(1).optional(),
      secondary: z.string().min(1).optional(),
      background: z.string().min(1).optional(),
      text: z.string().min(1).optional(),
    })
    .optional(),
});

export async function GET() {
  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch {
    return jsonError("Unauthorized", 401);
  }

  await connectToDb();
  const doc = await User.findById(user.id).lean();
  if (!doc) return jsonError("Not found", 404);

  return Response.json({
    settings: {
      defaultStyle: doc.preferences?.defaultStyle ?? "default",
      brandColors: {
        primary: doc.preferences?.brandColors?.primary ?? null,
        secondary: doc.preferences?.brandColors?.secondary ?? null,
        background: doc.preferences?.brandColors?.background ?? null,
        text: doc.preferences?.brandColors?.text ?? null,
      },
    },
  });
}

export async function POST(request: Request) {
  let user;
  try {
    user = await requireAuthenticatedUser();
  } catch {
    return jsonError("Unauthorized", 401);
  }

  const body = await request.json().catch(() => null);
  const parsed = SettingsSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  await connectToDb();
  const doc = await User.findById(user.id);
  if (!doc) return jsonError("Not found", 404);

  doc.preferences = doc.preferences ?? ({} as never);

  if (typeof parsed.data.defaultStyle === "string") {
    doc.preferences.defaultStyle = parsed.data.defaultStyle;
  }

  if (parsed.data.brandColors) {
    doc.preferences.brandColors = doc.preferences.brandColors ?? ({} as never);

    if (typeof parsed.data.brandColors.primary === "string") {
      doc.preferences.brandColors.primary = parsed.data.brandColors.primary;
    }
    if (typeof parsed.data.brandColors.secondary === "string") {
      doc.preferences.brandColors.secondary = parsed.data.brandColors.secondary;
    }
    if (typeof parsed.data.brandColors.background === "string") {
      doc.preferences.brandColors.background = parsed.data.brandColors.background;
    }
    if (typeof parsed.data.brandColors.text === "string") {
      doc.preferences.brandColors.text = parsed.data.brandColors.text;
    }
  }

  await doc.save();

  return Response.json({
    settings: {
      defaultStyle: doc.preferences?.defaultStyle ?? "default",
      brandColors: {
        primary: doc.preferences?.brandColors?.primary ?? null,
        secondary: doc.preferences?.brandColors?.secondary ?? null,
        background: doc.preferences?.brandColors?.background ?? null,
        text: doc.preferences?.brandColors?.text ?? null,
      },
    },
  });
}
