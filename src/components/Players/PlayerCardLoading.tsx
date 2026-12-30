import { Skeleton } from "@/components/ui/skeleton";

const PlayerCardLoading = () => {
  return (
    <div aria-hidden="true" className="flex min-w-0 items-center gap-3 rounded-xl border bg-card p-3">
      <Skeleton className="size-10 shrink-0 rounded-full sm:size-12" />
      <div className="flex-1 space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-2 w-full" /></div>
    </div>
  );
};

export default PlayerCardLoading;
