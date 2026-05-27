import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function CompareLoading() {
  return (
    <div className="container py-8">
      <LoadingSkeleton variant="table" />
    </div>
  );
}
