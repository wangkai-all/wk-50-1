import { Router, type Request, type Response } from "express";
import { FulfillmentService } from "../services/index.js";
import type { SubstitutionConfirmParams } from "../services/FulfillmentService.js";

const router = Router();

router.get("/fulfillment/pending", async (req: Request, res: Response): Promise<void> => {
  try {
    const orders = FulfillmentService.getPendingFloristOrders();

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取待处理订单失败",
    });
  }
});

router.post("/fulfillment/accept", async (req: Request, res: Response): Promise<void> => {
  try {
    const { floristId, orderId } = req.body as { floristId: string; orderId: string };

    if (!floristId || !orderId) {
      res.status(400).json({
        success: false,
        message: "参数错误：floristId 和 orderId 是必需的",
      });
      return;
    }

    const result = FulfillmentService.acceptOrder(floristId, orderId);

    if (!result) {
      res.status(400).json({
        success: false,
        message: "接单失败：花艺师或订单不存在，或订单状态不正确",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "接单成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "接单失败",
    });
  }
});

router.post("/fulfillment/status", async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId, status } = req.body as {
      orderId: string;
      status: "florist_accepted" | "making" | "completed_making";
    };

    if (!orderId || !status) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 和 status 是必需的",
      });
      return;
    }

    const result = FulfillmentService.updateMakingStatus(orderId, status);

    if (!result) {
      res.status(400).json({
        success: false,
        message: "状态更新失败：订单不存在或状态转换不合法",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "状态更新成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "状态更新失败",
    });
  }
});

router.get("/fulfillment/florists", async (req: Request, res: Response): Promise<void> => {
  try {
    const florists = FulfillmentService.getAvailableFlorists();

    res.status(200).json({
      success: true,
      data: florists,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取花艺师列表失败",
    });
  }
});

router.get("/substitution/check", async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.query as { orderId: string };

    if (!orderId) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 是必需的",
      });
      return;
    }

    const result = FulfillmentService.checkSubstitution(orderId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "检查替换需求失败",
    });
  }
});

router.post("/substitution/notify", async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.body as { orderId: string };

    if (!orderId) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 是必需的",
      });
      return;
    }

    const result = FulfillmentService.notifySubstitution(orderId);

    res.status(200).json({
      success: result.success,
      data: result,
      message: result.message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "通知替换失败",
    });
  }
});

router.post("/substitution/confirm", async (req: Request, res: Response): Promise<void> => {
  try {
    const params = req.body as SubstitutionConfirmParams;

    if (!params.recordId || params.accepted === undefined) {
      res.status(400).json({
        success: false,
        message: "参数错误：recordId 和 accepted 是必需的",
      });
      return;
    }

    const result = FulfillmentService.confirmSubstitution(params);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "替换记录不存在",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "替换确认成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "确认替换失败",
    });
  }
});

router.get("/substitution/list", async (req: Request, res: Response): Promise<void> => {
  try {
    const records = FulfillmentService.getSubstitutionList();

    res.status(200).json({
      success: true,
      data: records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取替换列表失败",
    });
  }
});

router.get("/fulfillment/stats", async (req: Request, res: Response): Promise<void> => {
  try {
    const stats = FulfillmentService.getStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取统计数据失败",
    });
  }
});

export default router;
