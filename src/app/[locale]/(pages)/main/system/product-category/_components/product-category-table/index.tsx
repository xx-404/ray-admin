"use client";
import { DataTable } from "@/components/table/data-table";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { type ProductCategory } from "@prisma/client";
import { Plus, Search, TreePine, List } from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import { createColumns } from "./columns";
import { api } from "@/trpc/react";
import { reload } from "@/app/actions";
import { usePathname } from "next/navigation";
import ProductCategoryDialog, { type CategoryDialogRefType } from "../product-category-dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

interface ProductCategoryTableProps {
  list: (ProductCategory & { parent?: { id: string; name: string; code: string } | null })[];
  total: number;
}

function ProductCategoryTable(params: ProductCategoryTableProps) {
  const { list, total } = params;
  const pathName = usePathname();
  const categoryDialogRef = useRef<CategoryDialogRefType>(null);
  const [viewMode, setViewMode] = useState<"list" | "tree">("list");
  const [searchName, setSearchName] = useState("");
  const [searchCode, setSearchCode] = useState("");
  const [searchLevel, setSearchLevel] = useState<string>("all");
  const [searchStatus, setSearchStatus] = useState<string>("all");
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | null>(null);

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
        description: error.message || "删除失败",
        variant: "destructive",
      });
    },
  });

  const categoryDetailApi = api.productCategory.getCategoryById.useMutation({
    onSuccess(data) {
      setSelectedCategory(data);
      setDetailOpen(true);
    },
  });

  const treeDataApi = api.productCategory.getCategoryTree.useMutation();
  const [treeData, setTreeData] = useState<any[]>([]);

  const reloadList = () => {
    reload(pathName);
  };

  const deleteCategory = (id: string) => {
    if (confirm("确定要删除该分类吗？")) {
      categoryDeleteApi.mutate({ id });
    }
  };

  const viewCategory = (id: string) => {
    categoryDetailApi.mutate({ id });
  };

  const handleSearch = () => {
    reload(pathName);
  };

  const handleViewModeChange = async (mode: "list" | "tree") => {
    setViewMode(mode);
    if (mode === "tree") {
      const data = await treeDataApi.mutateAsync({});
      setTreeData(data);
    }
  };

  const columns = useMemo(
    () => createColumns(categoryDialogRef, deleteCategory, viewCategory),
    [],
  );

  const filteredList = useMemo(() => {
    return list.filter((item) => {
      if (searchName && !item.name.includes(searchName)) return false;
      if (searchCode && !item.code.includes(searchCode)) return false;
      if (searchLevel !== "all" && item.level !== parseInt(searchLevel)) return false;
      if (searchStatus !== "all" && item.status !== searchStatus) return false;
      return true;
    });
  }, [list, searchName, searchCode, searchLevel, searchStatus]);

  const renderTreeNode = (node: any, depth = 0) => {
    const Icon = ICON_MAP[node.icon ?? ""];
    return (
      <div key={node.id} className="mb-2">
        <div
          className="flex items-center gap-2 rounded-md border p-3 hover:bg-muted/50"
          style={{ marginLeft: depth * 24 }}
        >
          {Icon && <Icon size={18} className="text-muted-foreground" />}
          <div className="flex-1">
            <div className="font-medium">{node.name}</div>
            <div className="text-sm text-muted-foreground">{node.code}</div>
          </div>
          <Badge variant={node.level === 1 ? "default" : "secondary"}>
            {node.level === 1 ? "一级" : "二级"}
          </Badge>
          <Badge variant={node.status === "0" ? "default" : "secondary"}>
            {node.status === "0" ? "启用" : "禁用"}
          </Badge>
        </div>
        {node.children?.map((child: any) => renderTreeNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <div>
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted-foreground">分类名称</label>
              <Input
                placeholder="请输入分类名称"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-[180px]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted-foreground">分类编码</label>
              <Input
                placeholder="请输入分类编码"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                className="w-[180px]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted-foreground">层级</label>
              <Select value={searchLevel} onValueChange={setSearchLevel}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="全部层级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="1">一级分类</SelectItem>
                  <SelectItem value="2">二级分类</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-muted-foreground">状态</label>
              <Select value={searchStatus} onValueChange={setSearchStatus}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="0">启用</SelectItem>
                  <SelectItem value="1">禁用</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" onClick={handleSearch}>
              <Search className="mr-2 h-4 w-4" />
              搜索
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => handleViewModeChange("list")}
          >
            <List className="mr-2 h-4 w-4" />
            列表视图
          </Button>
          <Button
            variant={viewMode === "tree" ? "default" : "outline"}
            size="sm"
            onClick={() => handleViewModeChange("tree")}
          >
            <TreePine className="mr-2 h-4 w-4" />
            树形视图
          </Button>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            categoryDialogRef.current?.setModel(true, "add");
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> 新增分类
        </Button>
      </div>

      <Separator className="mb-4 mt-4" />

      {viewMode === "list" ? (
        <DataTable columns={columns} data={filteredList} totalItems={filteredList.length} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>分类树形结构</CardTitle>
          </CardHeader>
          <CardContent>
            {treeData.length > 0 ? (
              treeData.map((node) => renderTreeNode(node))
            ) : (
              <div className="py-8 text-center text-muted-foreground">暂无数据</div>
            )}
          </CardContent>
        </Card>
      )}

      <ProductCategoryDialog ref={categoryDialogRef} reloadList={reloadList} />

      {/* 详情弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>分类详情</DialogTitle>
            <DialogDescription>查看分类详细信息</DialogDescription>
          </DialogHeader>
          {selectedCategory && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground">分类名称</label>
                  <div className="font-medium">{selectedCategory.name}</div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">分类编码</label>
                  <div className="font-medium">{selectedCategory.code}</div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">层级</label>
                  <div>
                    <Badge variant={selectedCategory.level === 1 ? "default" : "secondary"}>
                      {selectedCategory.level === 1 ? "一级分类" : "二级分类"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">状态</label>
                  <div>
                    <Badge variant={selectedCategory.status === "0" ? "default" : "secondary"}>
                      {selectedCategory.status === "0" ? "启用" : "禁用"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">排序</label>
                  <div className="font-medium">{selectedCategory.sortOrder}</div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">图标</label>
                  <div className="font-medium">{selectedCategory.icon ?? "-"}</div>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">描述</label>
                <div className="font-medium">{selectedCategory.description ?? "-"}</div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                <div>
                  <label>创建时间</label>
                  <div>{new Date(selectedCategory.createdAt).toLocaleString()}</div>
                </div>
                <div>
                  <label>更新时间</label>
                  <div>{new Date(selectedCategory.updatedAt).toLocaleString()}</div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ProductCategoryTable;
