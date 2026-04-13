"use client";

import { DataTable } from "@/components/table/data-table";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { type ProductCategory } from "@prisma/client";
import { Plus, RefreshCw } from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import { createColumns } from "./columns";
import { api } from "@/trpc/react";
import { reload } from "@/app/actions";
import { usePathname } from "next/navigation";
import CategoryDialog, {
  type CategoryDialogRefType,
} from "../category-dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

type CategoryWithParent = ProductCategory & {
  parent?: ProductCategory | null;
};

interface CategoryTableProps {
  list: CategoryWithParent[];
  total: number;
}

function CategoryTable(params: CategoryTableProps) {
  const { list, total } = params;
  const pathName = usePathname();
  const { toast } = useToast();
  const categoryDialogRef = useRef<CategoryDialogRefType>(null);
  const [searchName, setSearchName] = useState("");
  const [searchStatus, setSearchStatus] = useState<string>("");

  const categoryDeleteApi = api.productCategory.deleteCategory.useMutation({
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

  const reloadList = () => {
    reload(pathName);
  };

  const deleteCategory = (id: string) => {
    if (confirm("确定要删除该分类吗？")) {
      categoryDeleteApi.mutate({ id });
    }
  };

  const handleSearch = () => {
    reloadList();
  };

  const handleReset = () => {
    setSearchName("");
    setSearchStatus("");
    reloadList();
  };

  const columns = useMemo(
    () => createColumns(categoryDialogRef, deleteCategory),
    [],
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Input
            placeholder="分类名称"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="w-40"
          />
          <Select value={searchStatus} onValueChange={setSearchStatus}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">全部</SelectItem>
              <SelectItem value="0">启用</SelectItem>
              <SelectItem value="1">禁用</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" onClick={handleSearch}>
            搜索
          </Button>
          <Button size="sm" variant="outline" onClick={handleReset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            重置
          </Button>
        </div>
        <div className="flex-1" />
        <Button
          size="sm"
          onClick={() => {
            categoryDialogRef.current?.setModel(true, "add");
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> 新增分类
        </Button>
      </div>

      <Separator className="mb-4 mt-4" />
      <DataTable columns={columns} data={list} totalItems={total} />
      <CategoryDialog ref={categoryDialogRef} reloadList={reloadList} />
    </div>
  );
}

export default CategoryTable;
