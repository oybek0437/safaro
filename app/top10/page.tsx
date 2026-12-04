import { Suspense } from "react";
import { Top10View } from "@/components/top10/Top10View";

export default function Top10Page() {
  return (
    <Suspense>
      <Top10View />
    </Suspense>
  );
}
