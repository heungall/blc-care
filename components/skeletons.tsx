import { Card, Skeleton, SkeletonPanel } from "@/components/ui";

export function DashboardSkeleton() {
  return (
    <SkeletonPanel>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} variant="summary">
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="mt-4 h-9 w-28" />
            <Skeleton className="mt-3 h-4 w-36" />
            <Skeleton className="mt-5 h-11 w-full" />
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <ListPanelSkeleton />
        <ListPanelSkeleton />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <ListPanelSkeleton />
        <ListPanelSkeleton />
      </div>
    </SkeletonPanel>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <SkeletonPanel>
      <Card variant="summary" className="grid gap-4 lg:grid-cols-2 lg:gap-8">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-8 w-16" />
          </div>
          <div className="flex min-h-11 items-center justify-between gap-4">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 border-t border-divider pt-4 lg:gap-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          {[0, 1].map((index) => (
            <div key={index}>
              <Skeleton className="h-6 w-full" />
              <div className="flex min-h-11 items-center"><Skeleton className="h-4 w-20" /></div>
            </div>
          ))}
        </div>
      </Card>
      <Card variant="list" className="mt-8">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="mt-2 space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between border-t border-divider py-4">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4 w-12" />
            </div>
          ))}
        </div>
      </Card>
    </SkeletonPanel>
  );
}

export function MemberListSkeleton() {
  return (
    <SkeletonPanel>
      <div className="divide-y divide-divider rounded-2xl border border-divider bg-surface md:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="px-4 py-2">
            <div className="flex items-center gap-2">
              <Skeleton className="size-12 rounded-full" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-7 w-16 rounded-full" />
                </div>
                <Skeleton className="mt-2 h-4 w-44" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="hidden overflow-hidden rounded-2xl border border-divider bg-surface md:block">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] gap-4 border-b border-divider bg-canvas px-4 py-2">
          {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-4 w-20" />)}
        </div>
        <div className="divide-y divide-divider/60">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] items-center gap-4 px-4 py-4">
              <div className="flex items-center gap-2">
                <Skeleton className="size-12 rounded-full" />
                <div>
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="mt-2 h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-7 w-16 rounded-full" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-12" />
              <Skeleton className="ml-auto h-8 w-12" />
            </div>
          ))}
        </div>
      </div>
      <Skeleton className="mt-8 h-16 w-full" />
    </SkeletonPanel>
  );
}

export function ReportListSkeleton() {
  return (
    <SkeletonPanel>
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <Card key={index} variant="list" padding="compact" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-7 w-20 rounded-full" />
              </div>
              <Skeleton className="mt-3 h-4 w-64 max-w-full" />
              <Skeleton className="mt-2 h-3 w-32" />
            </div>
            <Skeleton className="h-11 w-full sm:w-24" />
          </Card>
        ))}
      </div>
    </SkeletonPanel>
  );
}

export function ReportDetailSkeleton() {
  return (
    <SkeletonPanel>
      <Card variant="sensitive">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="h-4 w-36" />
        </div>
        <Skeleton className="mt-4 h-4 w-28" />
        <Skeleton className="mt-2 h-20 w-full" />
      </Card>
      <section className="mt-8">
        <Skeleton className="h-7 w-28" />
        <div className="mt-2 divide-y divide-divider rounded-2xl border border-divider bg-canvas/70">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-7 w-16 rounded-full" />
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </SkeletonPanel>
  );
}

function ListPanelSkeleton() {
  return (
    <Card variant="list">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-11 w-24" />
      </div>
      <div className="mt-4 space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="border-t border-divider py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Skeleton className="h-5 w-24" />
                <Skeleton className="mt-2 h-3 w-36" />
              </div>
              <Skeleton className="h-7 w-16 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
