import { Suspense } from "react";
import { MapSection } from "@/components/map/MapSection";
import { CardListSkeleton } from "@/components/ui";

export default function MapPage() {
  return (
    <Suspense fallback={<CardListSkeleton count={3} />}>
      <MapSection />
    </Suspense>
  );
}
