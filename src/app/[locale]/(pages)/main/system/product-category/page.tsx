import PageContainer from "@/components/layout/page-container";
import ProductCategoryTable from "./_components/product-category-table";
import { SearchParams } from "nuqs";
import { searchParamsCache } from "@/lib/search-params";

type pageProps = {
  searchParams: SearchParams;
};

const ProductCategoryPage: React.FC<pageProps> = async (props: pageProps) => {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);
  const page = searchParamsCache.get("page");
  const pageLimit = searchParamsCache.get("limit");
  
  return (
    <PageContainer>
      <ProductCategoryTable page={page} pageSize={pageLimit} />
    </PageContainer>
  );
};

export default ProductCategoryPage;
