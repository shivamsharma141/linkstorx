import { cache } from "react";
import { notFound } from "next/navigation";

import { getCurrentUser } from "@/app/lib/auth/auth";
import { getPublicProfile } from "@/app/businessLogic/profileBusinessLogic";
import { getPublicStore } from "@/app/businessLogic/productBusinessLogic";

import PublicStoreView from "./PublicStoreView";

import "../public-profile.css";
import "./store.css";

export const dynamic = "force-dynamic";

// metadata aur page same data use karte hain, DB sirf ek baar hit ho
const loadProfile = cache(getPublicProfile);
const loadStore = cache(getPublicStore);

async function getViewerUserId() {
  try {
    const user = await getCurrentUser();
    return user?.id || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { username } = await params;

  try {
    const viewerUserId = await getViewerUserId();

    // Draft store ka metadata bahar leak nahi hona chahiye
    await loadProfile(username, viewerUserId);

    const { seller } = await loadStore(username);

    const title = `${seller.displayName || seller.username}'s Store | LinkStorx`;

    return {
      title,
      description:
        seller.bio || `Shop products from ${seller.displayName || seller.username} on LinkStorx.`,
      openGraph: {
        title,
        images: seller.profileImage ? [seller.profileImage] : [],
      },
    };
  } catch {
    return { title: "Store | LinkStorx" };
  }
}

export default async function PublicStorePage({ params, searchParams }) {
  const { username } = await params;
  const query = (await searchParams) || {};

  const viewerUserId = await getViewerUserId();

  /* ?lsPreview=1 editor ke live preview iframe ke liye hai. */
  const previewMode = query.lsPreview === "1" && Boolean(viewerUserId);

  // Page publish nahi hai => store bhi live nahi (owner ko preview milega)
  const [profile, store] = await Promise.all([
    loadProfile(username, viewerUserId).catch(() => notFound()),
    loadStore(username).catch(() => notFound()),
  ]);

  /* Store ka theme profile ke theme se aata hai */
  return (
    <PublicStoreView
      store={store}
      previewMode={previewMode}
      theme={profile.theme}
    />
  );
}