import { redirect } from "next/navigation";
import { getCurrentUser } from "@/app/lib/auth/auth";

export const dynamic = "force-dynamic";

export default async function AdminIndex() {
  const user = await getCurrentUser();

  if (!user || !user.isAdmin) redirect("/admin/login");

  redirect("/admin/selleronboardingverification");
}