import { Router, type Request, type Response } from "express";
import { ProductService } from "../services/index.js";
import type { ProductType, Season } from "../../shared/types.js";

const router = Router();

router.get("/products", async (req: Request, res: Response): Promise<void> => {
  try {
    const { type, season, keyword, isHot, isNew, page, pageSize } = req.query;

    const result = ProductService.getProductList({
      type: type as ProductType | undefined,
      season: season as Season | undefined,
      keyword: keyword as string | undefined,
      isHot: isHot !== undefined ? isHot === "true" : undefined,
      isNew: isNew !== undefined ? isNew === "true" : undefined,
      page: page ? parseInt(page as string, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize as string, 10) : undefined,
    });

    res.status(200).json({
      success: true,
      data: { items: result.list, total: result.total },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取商品列表失败",
    });
  }
});

router.get("/products/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const product = ProductService.getProductDetail(id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: "商品不存在",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取商品详情失败",
    });
  }
});

router.get("/skus", async (req: Request, res: Response): Promise<void> => {
  try {
    const skus = ProductService.getSkuList();

    res.status(200).json({
      success: true,
      data: skus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取SKU列表失败",
    });
  }
});

export default router;
