import React, { Suspense } from "react";
import { ExploreClient } from "@/components/explore-client";

export const dynamic = "force-dynamic";

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ExploreClient />
    </Suspense>
  );
}
