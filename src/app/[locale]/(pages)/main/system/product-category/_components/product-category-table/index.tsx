"use client";

import { DataTable } from "@/components/table/data-table";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { type ProductCategory } from "@prisma/client";
import { Plus, TreeDeciduous } from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import { createColumns } from "./columns";
import { api } from "@/trpc/react";
import ProductCategoryDialog, {
  type ProductCategoryDialogRefType,
} from "../product-category-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TreeView, type TreeDataItem } from "@/components/tree-view";
import { useToast } from "@/hooks/use-toast";

interface ProductCategoryTableProps {
  page: number;
  pageSize: number;
}

function ProductCategoryTable(params: ProductCategoryTableProps) {
  const { page, pageSize } = params;
  const dialogRef = useRef<ProductCategoryDialogRefType>(null);
  const [treeOpen, setTreeOpen] = useState(false);
  const { toast } = useToast();

  const { data: categoryData, refetch } = api.productCategory.getCategoryList.useQuery({
    pageNum: page,
    pageSize: pageSize,
  });

  const list = categoryData?.list ?? [];
  const total = categoryData?.total ?? 0;

  const deleteApi = api.productCategory.deleteCategory.useMutation({
    onSuccess() {
      toast({
        title: "删除成功",
      });
      reloadList();
    },
    onError(error) {
      toast({
        title: "删除失败",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const treeApi = api.productCategory.getCategoryTree.useMutation();

  const reloadList = async () => {
    await refetch();
  };

  const deleteCategory = (id: string) => {
    if (confirm("确定要删除该分类吗？")) {
      deleteApi.mutate({ id });
    }
  };

  const columns = useMemo(
    () => createColumns(dialogRef, deleteCategory),
    [],
  );

  const handleOpenTree = async () => {
    setTreeOpen(true);
    await treeApi.mutateAsync();
  };

  const convertToTreeData = (
    categories: (ProductCategory & { children?: ProductCategory[] })[],
  ): TreeDataItem[] => {
    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      children: category.children
        ? convertToTreeData(category.children)
        : undefined,
    }));
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleOpenTree}
          >
            <TreeDeciduous className="mr-2 h-4 w-4" /> 树形结构
          </Button>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            dialogRef.current?.setModel(true, "add");
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> 新增分类
        </Button>
      </div>
      <Separator className="mb-4 mt-4" />
      <DataTable columns={columns} data={list} totalItems={total} />
      <ProductCategoryDialog ref={dialogRef} reloadList={reloadList} />

      <Dialog open={treeOpen} onOpenChange={setTreeOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>产品分类树形结构</DialogTitle>
          </DialogHeader>
          <div className="max-h-[400px] overflow-auto">
            {treeApi.data && treeApi.data.length > 0 ? (
              <TreeView
                data={convertToTreeData(treeApi.data)}
                expandAll
              />
            ) : (
              <div className="py-8 text-center text-muted-foreground">
                暂无分类数据
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ProductCategoryTable;
