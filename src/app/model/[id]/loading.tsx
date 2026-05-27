import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export default function ModelDetailLoading() {
  return (
    <div className="container py-8">
      <LoadingSkeleton variant="detail" />
    </div>
  );
}
