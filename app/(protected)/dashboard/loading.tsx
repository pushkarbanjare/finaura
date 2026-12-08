import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 space-y-4">
      <Skeleton className="h-8 w-48 mt-4" />

      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-24" />
        <Skeleton className="h-10 w-20" />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <Card className="min-h-80 lg:h-80 flex-1 p-4">
          <Skeleton className="h-full w-full" />
        </Card>
        <Card className="min-h-80 lg:h-80 flex-1 p-4">
          <Skeleton className="h-full w-full" />
        </Card>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <Card className="flex-1 p-4 space-y-3">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </Card>
        <Card className="flex-1 p-4 space-y-3">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </Card>
      </div>
    </div>
  );
}