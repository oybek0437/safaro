import { Suspense } from "react";
import { RegionsView } from "@/components/guide/RegionsView";

export default function RegionsPage() {
  return (
    <Suspense>
      <RegionsView />
    </Suspense>
  );
}
