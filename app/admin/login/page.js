import { redirect } from "next/navigation";
import { getCurrentUser } from "@/app/lib/auth/auth";

import AdminLoginForm from "./AdminLoginForm";
import "./adminLogin.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Login | LinkStorX",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const user = await getCurrentUser();

  // Admin pehle se login hai to seedha panel
  if (user?.isAdmin) redirect("/admin");

  return <AdminLoginForm />;
}