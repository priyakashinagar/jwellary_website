import { Skeleton } from "@/components/common";

export function ProductCardSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <div className="card__media">
        <Skeleton h="100%" r={0} />
      </div>
      <div className="card__body">
        <Skeleton w="50%" h={10} />
        <Skeleton w="85%" h={20} />
        <Skeleton w="40%" h={18} />
      </div>
    </div>
  );
}
