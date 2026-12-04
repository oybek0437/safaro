import { Suspense } from "react";
import { PlanView } from "@/components/plan/PlanView";
import { CardListSkeleton } from "@/components/ui";

export default function PlanPage() {
  return (
    <Suspense fallback={<CardListSkeleton count={3} />}>
      <PlanView />
    </Suspense>
  );
}
