import { Button } from "@/components/ui/button";
import { FileQuestion } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <FileQuestion className="h-12 w-12 text-muted-foreground" />
      <h1 className="text-2xl font-bold">页面未找到</h1>
      <p className="text-muted-foreground text-center max-w-md">
        您查找的页面不存在或已被移动。
      </p>
      <Link href="/">
        <Button variant="default">返回首页</Button>
      </Link>
    </div>
  );
}
