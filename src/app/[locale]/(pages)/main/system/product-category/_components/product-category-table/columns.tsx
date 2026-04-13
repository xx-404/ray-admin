"use client";

import TableAction from "@/components/table/table-action";
import { type ProductCategory } from "@prisma/client";
import { type ColumnDef } from "@tanstack/react-table";
import { type CategoryDialogRefType } from "../product-category-dialog";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Home, Shirt, Phone, Laptop, Sofa, Refrigerator, Package, type LucideIcon } from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  Smartphone,
  Home,
  Shirt,
  Phone,
  Laptop,
  Sofa,
  Refrigerator,
  Package,
};

const STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  "0": { label: "启用", variant: "default" },
  "1": { label: "禁用", variant: "secondary" },
};

export const createColumns = (
  categoryDialogRef: React.MutableRefObject<CategoryDialogRefType>,
  deleteCategory: (id: string) => void,
  viewCategory: (id: string) => void,
): ColumnDef<ProductCategory & { parent?: { id: string; name: string; code: string } | null }>[] => {
  return [
    {
      header: "分类名称",
      accessorKey: "name",
    },
    {
      header: "分类编码",
      accessorKey: "code",
    },
    {
      header: "层级",
      accessorKey: "level",
      cell: ({ row }) => (
        <Badge variant={row.original.level === 1 ? "default" : "secondary"}>
          {row.original.level === 1 ? "一级分类" : "二级分类"}
        </Badge>
      ),
    },
    {
      header: "父级分类",
      accessorKey: "parent",
      cell: ({ row }) => <div>{row.original.parent?.name ?? "-"}</div>,
    },
    {
      header: "描述",
      accessorKey: "description",
      cell: ({ row }) => <div className="max-w-[200px] truncate">{row.original.description ?? "-"}</div>,
    },
    {
      header: "排序",
      accessorKey: "sortOrder",
    },
    {
      header: "状态",
      accessorKey: "status",
      cell: ({ row }) => {
        const status = STATUS_MAP[row.original.status] ?? { label: "未知", variant: "outline" };
        return <Badge variant={status.variant}>{status.label}</Badge>;
      },
    },
    {
      header: "图标",
      accessorKey: "icon",
      cell: ({ row }) => {
        const Icon = ICON_MAP[row.original.icon ?? ""];
        return Icon ? <Icon size={18} /> : "-";
      },
    },
    {
      header: "操作",
      accessorKey: "action",
      cell: ({ row }) => (
        <TableAction
          row={row}
          actions={[
            {
              title: "查看",
              action: () => viewCategory(row.original.id),
            },
            {
              title: "编辑",
              action: () =>
                categoryDialogRef?.current.setModel(true, "edit", row.original),
            },
            {
              title: "删除",
              action: () => {
                deleteCategory(row.original.id);
              },
            },
          ]}
        />
      ),
    },
  ];
};
