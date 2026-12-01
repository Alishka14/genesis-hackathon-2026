import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "./security";

/** Server-side access control for every dashboard page (not just hidden links). */
export async function requireOwner() {
  if (!verifySession((await cookies()).get(SESSION_COOKIE)?.value)) redirect("/dashboard/login/");
}
