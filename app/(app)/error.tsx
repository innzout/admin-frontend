"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

// Sits inside the app layout, so the menu stays usable when a page crashes.
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="font-heading text-lg font-semibold">This page ran into a problem</p>
      <p className="max-w-sm text-sm text-muted-foreground">Your saved data is safe. Try again, or open another page from the menu.</p>
      <Button variant="outline" onClick={() => retry()}>
        Try again
      </Button>
    </div>
  );
}
