import PageContainer from "@/components/layout/page-container";
import ProductCategoryTable from "./_components/product-category-table";
import { api } from "@/trpc/server";
import { SearchParams } from "nuqs";
import { searchParamsCache } from "@/lib/search-params";

type PageProps = {
  searchParams: Promise<SearchParams>;
};

const ProductCategoryPage: React.FC<PageProps> = async (props: PageProps) => {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);
  const page = searchParamsCache.get("page");
  const pageLimit = searchParamsCache.get("limit");
  
  const categoryData = await api.productCategory.getCategoryList.mutate({
    pageNum: page ?? 1,
    pageSize: pageLimit ?? 10,
  });

  return (
    <PageContainer>
      <ProductCategoryTable 
        list={categoryData.list ?? []} 
        total={categoryData.total ?? 0} 
      />
    </PageContainer>
  );
};

export default ProductCategoryPage;
