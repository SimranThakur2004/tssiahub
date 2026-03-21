export function EventCardSkeleton() {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm animate-pulse">
      {/* Image Skeleton */}
      <div className="h-56 bg-gray-100 w-full" />

      <div className="p-8">
        {/* Badge Skeleton */}
        <div className="w-24 h-5 bg-gray-100 rounded-full mb-6" />

        {/* Title Skeleton */}
        <div className="space-y-2 mb-6">
          <div className="h-6 bg-gray-100 rounded-lg w-3/4" />
          <div className="h-6 bg-gray-100 rounded-lg w-1/2" />
        </div>

        {/* Details Skeleton */}
        <div className="space-y-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-gray-100 rounded-full" />
            <div className="h-3 bg-gray-100 rounded text-[10px] w-24" />
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-gray-100 rounded-full" />
            <div className="h-3 bg-gray-100 rounded text-[10px] w-32" />
          </div>
        </div>

        {/* Footer Skeleton */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-50">
          <div className="w-20 h-3 bg-gray-100 rounded" />
          <div className="w-16 h-3 bg-gray-100 rounded" />
        </div>
      </div>
    </div>
  );
}
