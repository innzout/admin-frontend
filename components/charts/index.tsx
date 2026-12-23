"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// The chart library is large, so it loads after the page rather than with it.
// Each placeholder has its chart's height, so nothing jumps.
export const CashTrendChart = dynamic(() => import("./cash-trend-chart"), {
  ssr: false,
  loading: () => <Skeleton className="h-[260px] w-full" />,
});
export const LeadStageChart = dynamic(() => import("./lead-stage-chart"), {
  ssr: false,
  loading: () => <Skeleton className="h-[180px] w-full" />,
});
export const CashFlowChart = dynamic(() => import("./cash-flow-chart"), {
  ssr: false,
  loading: () => <Skeleton className="h-[240px] w-full" />,
});
