import { notFound } from "next/navigation";

import { getCurrentUser } from "@/app/lib/auth/auth";
import { getPublicProfile } from "@/app/businessLogic/profileBusinessLogic";
import { getPublicStore } from "@/app/businessLogic/productBusinessLogic";

import PublicProfileView from "./PublicProfileView";

import "./public-profile.css";

/* Publish ke baad turant effect dikhe, cache na ho */
export const dynamic = "force-dynamic";

async function getViewerUserId() {
  try {
    const user = await getCurrentUser();
    return user?.id || null;
  } catch {
    return null;
  }
}

export default async function PublicProfilePage({ params }) {
  const { username } = await params;

  const viewerUserId = await getViewerUserId();

  // Dono queries ek saath (pehle ek ke baad ek chalti thi)
  const [profile, storeProducts] = await Promise.all([
    // Draft hai toh sirf owner dekh sakta hai, baaki sabko 404
    getPublicProfile(username, viewerUserId).catch(() => notFound()),
    // Store / products na ho to Shop tab empty state dikhata hai
    getPublicStore(username)
      .then((store) => store.products || [])
      .catch(() => []),
  ]);

  return <PublicProfileView profile={profile} storeProducts={storeProducts} />;
}
