import PageContainer from "@/components/layout/page-container";
import CategoryTable from "./_components/category-table";
import { CategoryTree } from "./_components/category-tree";
import { api } from "@/trpc/server";
import { SearchParams } from "nuqs";
import { searchParamsCache } from "@/lib/search-params";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Layers, List } from "lucide-react";

type PageProps = {
  searchParams: SearchParams;
};

const ProductCategoryPage: React.FC = async (props: PageProps) => {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);
  const page = searchParamsCache.get("page");
  const pageLimit = searchParamsCache.get("limit");

  const [categoryData, categoryTree] = await Promise.all([
    api.productCategory.getCategoryList.mutate({
      pageNum: page,
      pageSize: pageLimit,
    }),
    api.productCategory.getCategoryTree.mutate(),
  ]);

  return (
    <PageContainer>
      <Tabs defaultValue="list" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="list" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            列表视图
          </TabsTrigger>
          <TabsTrigger value="tree" className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            树形视图
          </TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <CategoryTable
            list={categoryData.list ?? []}
            total={categoryData.total ?? 0}
          />
        </TabsContent>
        <TabsContent value="tree">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <CategoryTree data={categoryTree ?? []} />
            </div>
            <div className="text-muted-foreground text-sm">
              <p className="mb-2">💡 提示：</p>
              <ul className="ml-4 list-disc space-y-1">
                <li>点击分类右侧的设置按钮可查看详情</li>
                <li>可切换到列表视图进行新增、编辑、删除操作</li>
                <li>一级分类下包含子分类时无法直接删除</li>
              </ul>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
};

export default ProductCategoryPage;
