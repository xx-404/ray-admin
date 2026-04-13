"use client";

import { STATUS } from "@/app/[locale]/constant";
import TableAction from "@/components/table/table-action";
import { type ProductCategory } from "@prisma/client";
import { type ColumnDef } from "@tanstack/react-table";
import { type ProductCategoryDialogRefType } from "../product-category-dialog";

export const createColumns = (
  dialogRef: React.MutableRefObject<ProductCategoryDialogRefType>,
  deleteCategory: (id: string) => void,
): ColumnDef<ProductCategory & { parentCategory?: ProductCategory }>[] => {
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
      header: "父级分类",
      accessorKey: "parentId",
      cell: ({ row }) => (
        <div>{row.original.parentCategory?.name ?? "-"}</div>
      ),
    },
    {
      header: "描述",
      accessorKey: "description",
      cell: ({ row }) => (
        <div className="max-w-[200px] truncate">
          {row.original.description ?? "-"}
        </div>
      ),
    },
    {
      header: "排序",
      accessorKey: "sortOrder",
    },
    {
      header: "状态",
      accessorKey: "status",
      cell: ({ row }) => STATUS[row.original.status],
    },
    {
      header: "创建时间",
      accessorKey: "createdAt",
      cell: ({ row }) => (
        <div>
          {new Date(row.original.createdAt).toLocaleDateString("zh-CN")}
        </div>
      ),
    },
    {
      header: "操作",
      accessorKey: "action",
      cell: ({ row }) => (
        <TableAction
          row={row}
          actions={[
            {
              title: "详情",
              action: () =>
                dialogRef?.current?.setModel(true, "view", row.original),
            },
            {
              title: "编辑",
              action: () =>
                dialogRef?.current?.setModel(true, "edit", row.original),
            },
            {
              title: "删除",
              action: () => deleteCategory(row.original.id),
            },
          ]}
        />
      ),
    },
  ];
};
