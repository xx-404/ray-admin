"use client";

import {
  ChevronRight,
  Folder,
  FolderOpen,
  Layers,
  Settings,
} from "lucide-react";
import React, { useState } from "react";
import { type CategoryTreeType } from "@/server/api/routers/productCategory";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface CategoryTreeProps {
  data: CategoryTreeType[];
  onView?: (category: CategoryTreeType) => void;
  onEdit?: (category: CategoryTreeType) => void;
}

function TreeItem({
  item,
  level = 0,
  onView,
  onEdit,
}: {
  item: CategoryTreeType;
  level?: number;
  onView?: (category: CategoryTreeType) => void;
  onEdit?: (category: CategoryTreeType) => void;
}) {
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div
          className={`flex items-center gap-2 rounded-lg p-2 hover:bg-muted ${hasChildren ? "" : "ml-6"}`}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
        >
          {hasChildren && (
            <CollapsibleTrigger asChild>
              <button className="flex items-center">
                <ChevronRight
                  className={`h-4 w-4 transition-transform ${isOpen ? "rotate-90" : ""}`}
                />
              </button>
            </CollapsibleTrigger>
          )}
          {hasChildren ? (
            isOpen ? (
              <FolderOpen className="h-5 w-5 text-amber-500" />
            ) : (
              <Folder className="h-5 w-5 text-amber-500" />
            )
          ) : (
            <Layers className="h-5 w-5 text-blue-500" />
          )}
          <span className="flex-1 font-medium">{item.name}</span>
          <Badge variant={item.status === "0" ? "default" : "destructive"}>
            {item.status === "0" ? "启用" : "禁用"}
          </Badge>
          <button
            className="rounded p-1 hover:bg-background"
            onClick={() => onView?.(item)}
            title="查看详情"
          >
            <Settings className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
        {hasChildren && (
          <CollapsibleContent>
            {item.children?.map((child) => (
              <TreeItem
                key={child.id}
                item={child}
                level={level + 1}
                onView={onView}
                onEdit={onEdit}
              />
            ))}
          </CollapsibleContent>
        )}
      </Collapsible>
    </div>
  );
}

export function CategoryTree({ data, onView, onEdit }: CategoryTreeProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="h-5 w-5" />
          分类树形结构
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          {data.map((item) => (
            <TreeItem
              key={item.id}
              item={item}
              onView={onView}
              onEdit={onEdit}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
