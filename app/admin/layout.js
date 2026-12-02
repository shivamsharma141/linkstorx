import { getCurrentUser } from "@/app/lib/auth/auth";
import AdminSidebar from "./AdminSidebar";

import "./adminShell.css";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

/*
 * Admin nahi hai to sirf children dikhte hain (taaki /admin/login khul sake, bina sidebar ke).
 * Baaki saare admin pages / server actions khud requireAdmin() chalate hain,
 * isliye outsider ko wahan 404 hi milta hai.
 */
export default async function AdminLayout({ children }) {
  const user = await getCurrentUser();

  if (!user || !user.isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="ash-shell">
      <AdminSidebar username={user.username} />
      <main className="ash-main">{children}</main>
    </div>
  );
}