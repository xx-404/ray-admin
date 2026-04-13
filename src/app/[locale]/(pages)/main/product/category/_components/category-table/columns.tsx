"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash } from "lucide-react";
import { type ProductCategory } from "@prisma/client";
import { type CategoryDialogRefType } from "../category-dialog";
import { Badge } from "@/components/ui/badge";

type CategoryWithParent = ProductCategory & {
  parent?: ProductCategory | null;
};

export const createColumns = (
  dialogRef: React.RefObject<CategoryDialogRefType>,
  onDelete: (id: string) => void,
): ColumnDef<CategoryWithParent>[] => {
  return [
    {
      accessorKey: "name",
      header: "分类名称",
      cell: ({ row }) => (
        <div className="font-medium">{row.original.name}</div>
      ),
    },
    {
      accessorKey: "level",
      header: "分类层级",
      cell: ({ row }) => (
        <Badge variant={row.original.level === 1 ? "default" : "secondary"}>
          {row.original.level === 1 ? "一级分类" : "二级分类"}
        </Badge>
      ),
    },
    {
      accessorKey: "parent",
      header: "父级分类",
      cell: ({ row }) => (
        <span>{row.original.parent?.name ?? "-"}</span>
      ),
    },
    {
      accessorKey: "sort",
      header: "排序",
      cell: ({ row }) => <span>{row.original.sort}</span>,
    },
    {
      accessorKey: "status",
      header: "状态",
      cell: ({ row }) => (
        <Badge variant={row.original.status === "0" ? "default" : "destructive"}>
          {row.original.status === "0" ? "启用" : "禁用"}
        </Badge>
      ),
    },
    {
      accessorKey: "description",
      header: "描述",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {row.original.description ?? "-"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "操作",
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                dialogRef.current?.setModel(true, "view", row.original);
              }}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                dialogRef.current?.setModel(true, "edit", row.original);
              }}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(row.original.id)}
            >
              <Trash className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        );
      },
    },
  ];
};
