import { Router, type Request, type Response } from "express";
import { InventoryService } from "../services/index.js";
import type { InventoryItem, WastageRecord } from "../services/InventoryService.js";

const router = Router();

router.get("/store/:storeId", async (req: Request, res: Response): Promise<void> => {
  try {
    const { storeId } = req.params;
    const inventory = InventoryService.getInventoryList(storeId);

    res.status(200).json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取门店库存失败",
    });
  }
});

router.post("/reserve", async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId, items } = req.body as { orderId: string; items: InventoryItem[] };

    if (!orderId || !items || !Array.isArray(items)) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 和 items 是必需的",
      });
      return;
    }

    const result = InventoryService.reserveInventory(orderId, items);

    res.status(200).json({
      success: result.success,
      data: result,
      message: result.message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "库存预扣失败",
    });
  }
});

router.post("/confirm", async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.body as { orderId: string };

    if (!orderId) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 是必需的",
      });
      return;
    }

    const result = InventoryService.confirmDeduction(orderId);

    res.status(200).json({
      success: result,
      data: { orderId, confirmed: result },
      message: result ? "库存确认成功" : "库存确认失败",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "库存确认失败",
    });
  }
});

router.post("/release", async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.body as { orderId: string };

    if (!orderId) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 是必需的",
      });
      return;
    }

    const result = InventoryService.releaseInventory(orderId);

    res.status(200).json({
      success: result,
      data: { orderId, released: result },
      message: result ? "库存释放成功" : "库存释放失败",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "库存释放失败",
    });
  }
});

router.post("/wastage", async (req: Request, res: Response): Promise<void> => {
  try {
    const { records } = req.body as { records: WastageRecord[] };

    if (!records || !Array.isArray(records)) {
      res.status(400).json({
        success: false,
        message: "参数错误：records 是必需的数组",
      });
      return;
    }

    const result = InventoryService.recordWastage(records);

    res.status(200).json({
      success: result.success,
      data: result,
      message: result.success ? "损耗记录成功" : "部分损耗记录失败",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "损耗记录失败",
    });
  }
});

router.get("/alerts", async (req: Request, res: Response): Promise<void> => {
  try {
    const { threshold } = req.query;
    const alerts = InventoryService.getLowStockAlerts(
      threshold ? parseInt(threshold as string, 10) : undefined
    );

    res.status(200).json({
      success: true,
      data: alerts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取库存预警失败",
    });
  }
});

export default router;
