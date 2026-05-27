"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Building2 } from "lucide-react";

interface CompanyCardProps {
  id: string;
  name: string;
  type: string;
  description: string | null;
  logoUrl: string | null;
  modelCount: number;
}

export function CompanyCard({
  id,
  name,
  type,
  description,
  logoUrl,
  modelCount,
}: CompanyCardProps) {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start gap-3">
          {logoUrl ? (
            <img src={logoUrl} alt={name} className="h-10 w-10 rounded object-contain" />
          ) : (
            <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
              <Building2 className="h-5 w-5 text-muted-foreground" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <Link
              href={`/platform/${id}`}
              className="font-semibold hover:underline block"
            >
              {name}
            </Link>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant={type === "MODEL_VENDOR" ? "default" : "secondary"} className="text-[10px] px-1.5 py-0">
                {type === "MODEL_VENDOR" ? "模型厂商" : "工具平台"}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {modelCount} 个模型
              </span>
            </div>
          </div>
        </div>

        {description && (
          <p className="text-xs text-muted-foreground line-clamp-2">{description}</p>
        )}
      </CardContent>

      <CardFooter className="px-4 pb-4 pt-0">
        <Link href={`/platform/${id}`} className="w-full">
          <Button variant="outline" size="sm" className="w-full gap-1">
            查看详情 <ArrowUpRight className="h-3 w-3" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
