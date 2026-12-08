import { cache } from "react";
import { notFound } from "next/navigation";

import { getCurrentUser } from "@/app/lib/auth/auth";
import { getPublicProfile } from "@/app/businessLogic/profileBusinessLogic";
import { getPublicProduct } from "@/app/businessLogic/productBusinessLogic";

import PublicProductView from "./PublicProductView";

import "../../public-profile.css";
import "../store.css";
import "./product.css";

export const dynamic = "force-dynamic";

// metadata aur page same data use karte hain, DB sirf ek baar hit ho
const loadProfile = cache(getPublicProfile);
const loadProduct = cache(getPublicProduct);

async function getViewerUserId() {
  try {
    const user = await getCurrentUser();
    return user?.id || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { username, productSlug } = await params;

  try {
    const viewerUserId = await getViewerUserId();

    // Draft product ka metadata bahar leak nahi hona chahiye
    await loadProfile(username, viewerUserId);

    const product = await loadProduct(username, productSlug);

    const title = `${product.name} | ${username} Store`;

    return {
      title,
      description: product.shortDescription || product.name,
      openGraph: {
        title,
        images: product.images?.length ? [product.images[0]] : [],
      },
    };
  } catch {
    return { title: "Product | LinkStorx" };
  }
}

export default async function PublicProductPage({ params }) {
  const { username, productSlug } = await params;

  const viewerUserId = await getViewerUserId();

  // Page publish nahi hai => product bhi live nahi (owner ko preview milega)
  const [, product] = await Promise.all([
    loadProfile(username, viewerUserId).catch(() => notFound()),
    loadProduct(username, productSlug).catch(() => notFound()),
  ]);

  return <PublicProductView product={product} username={username} />;
}