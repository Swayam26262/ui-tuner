import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { connectToDb } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { signSession, SESSION_COOKIE_NAME } from "@/lib/session";
import { registerSchema } from "@/lib/validators";
import { User } from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid input", 400);
  }

  const { email, password, name } = parsed.data;

  try {
    await connectToDb();
  } catch {
    return jsonError(
      "Database connection failed. Check MONGODB_URI and MongoDB Atlas Network Access (IP whitelist).",
      503
    );
  }

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    return jsonError("Email already in use", 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, passwordHash, name });

  const token = await signSession({ sub: user._id.toString(), email });
  const cookieStore = await cookies();
  cookieStore.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return Response.json({
    user: { id: user._id.toString(), email: user.email, name: user.name ?? null },
  });
}
