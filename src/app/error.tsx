"use client";

import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <AlertCircle className="h-12 w-12 text-destructive" />
      <h1 className="text-2xl font-bold">出错了</h1>
      <p className="text-muted-foreground text-center max-w-md">
        {error.message || "发生了意外错误，请重试。"}
      </p>
      <div className="flex gap-3">
        <Button onClick={reset} variant="default">
          重试
        </Button>
        <Button onClick={() => (window.location.href = "/")} variant="outline">
          返回首页
        </Button>
      </div>
    </div>
  );
}
