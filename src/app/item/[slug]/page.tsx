import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ItemDetailView } from "@/components/collections/ItemDetailView";
import { CosmicPageSkeleton } from "@/components/ui/CosmicPageSkeleton";
import { DataStateNotice } from "@/components/ui/DataStateNotice";
import {
  fetchItemBySlug,
  fetchRelatedItems,
  fetchStaticItemSlugs,
} from "@/lib/repositories/universeRepository";

export async function generateStaticParams() {
  return fetchStaticItemSlugs();
}

async function ItemDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const itemRes = await fetchItemBySlug(slug);

  if (itemRes.source === "error") {
    return (
      <DataStateNotice
        variant="error"
        description={itemRes.error}
        showHomeLink
      />
    );
  }

  if (!itemRes.data) {
    notFound();
  }

  const relatedItems = await fetchRelatedItems(itemRes.data, 3);

  return <ItemDetailView item={itemRes.data} relatedItems={relatedItems} />;
}

export default function ItemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <AppShell>
      <Suspense fallback={<CosmicPageSkeleton />}>
        <ItemDetailContent params={params} />
      </Suspense>
    </AppShell>
  );
}
