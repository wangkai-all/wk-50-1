import type { Product, FlowerSKU, ProductType, Season } from "../../shared/types";
import { memoryStore } from "../store/memoryStore";

export interface ProductListParams {
  type?: ProductType;
  season?: Season;
  keyword?: string;
  isHot?: boolean;
  isNew?: boolean;
  page?: number;
  pageSize?: number;
}

export interface ProductListResult {
  list: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export const ProductService = {
  getProductList(params: ProductListParams = {}): ProductListResult {
    const {
      type,
      season,
      keyword,
      isHot,
      isNew,
      page = 1,
      pageSize = 20,
    } = params;

    let products = memoryStore.getAllProducts();

    if (type) {
      products = products.filter((p) => p.type === type);
    }

    if (season && season !== "all") {
      products = products.filter((p) => p.seasonTag === season || p.seasonTag === "all");
    }

    if (keyword) {
      const kw = keyword.toLowerCase();
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(kw) ||
          p.description.toLowerCase().includes(kw) ||
          p.tags.some((t) => t.toLowerCase().includes(kw))
      );
    }

    if (isHot !== undefined) {
      products = products.filter((p) => p.isHot === isHot);
    }

    if (isNew !== undefined) {
      products = products.filter((p) => p.isNew === isNew);
    }

    const total = products.length;
    const start = (page - 1) * pageSize;
    const list = products.slice(start, start + pageSize);

    return { list, total, page, pageSize };
  },

  getProductDetail(id: string): Product | undefined {
    return memoryStore.getProductById(id);
  },

  searchProducts(keyword: string, page: number = 1, pageSize: number = 20): ProductListResult {
    return ProductService.getProductList({ keyword, page, pageSize });
  },

  getSkuList(): FlowerSKU[] {
    return memoryStore.getAllFlowerSkus();
  },

  getSkuDetail(id: string): FlowerSKU | undefined {
    return memoryStore.getFlowerSkuById(id);
  },
};
