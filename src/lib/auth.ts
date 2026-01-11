import { cookies } from "next/headers";
import { connectToDb } from "@/lib/db";
import { verifySession, SESSION_COOKIE_NAME } from "@/lib/session";
import { User } from "@/models/User";

export async function getAuthenticatedUser(): Promise<
  | {
      id: string;
      email: string;
      name?: string;
    }
  | null
> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySession(token);
  if (!session) return null;

  await connectToDb();
  const user = await User.findById(session.sub).lean();
  if (!user) return null;

  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name ?? undefined,
  };
}

export async function requireAuthenticatedUser(): Promise<{
  id: string;
  email: string;
  name?: string;
}> {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}
