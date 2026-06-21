import { Router, type Request, type Response } from "express";
import { SubscriptionService } from "../services/index.js";
import type { CreateSubscriptionParams } from "../services/SubscriptionService.js";

const router = Router();

router.get("/subscription/plans", async (req: Request, res: Response): Promise<void> => {
  try {
    const plans = SubscriptionService.getPlanList();

    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取订阅计划失败",
    });
  }
});

router.post("/subscription/subscribe", async (req: Request, res: Response): Promise<void> => {
  try {
    const params = req.body as CreateSubscriptionParams;

    if (!params.userId || !params.userName || !params.userPhone ||
        !params.userAddress || !params.planId) {
      res.status(400).json({
        success: false,
        message: "参数错误：缺少必需字段",
      });
      return;
    }

    const result = SubscriptionService.createSubscription(params);

    if (!result) {
      res.status(400).json({
        success: false,
        message: "订阅失败：订阅计划不存在",
      });
      return;
    }

    res.status(201).json({
      success: true,
      data: result,
      message: "订阅成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "订阅失败",
    });
  }
});

router.get("/subscription/list", async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.query as { userId?: string };

    if (!userId) {
      res.status(400).json({
        success: false,
        message: "参数错误：userId 是必需的",
      });
      return;
    }

    const subscriptions = SubscriptionService.getUserSubscriptions(userId);

    res.status(200).json({
      success: true,
      data: subscriptions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取订阅列表失败",
    });
  }
});

router.post("/subscription/:id/cancel", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = SubscriptionService.cancelSubscription(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "订阅不存在",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "取消订阅成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "取消订阅失败",
    });
  }
});

export default router;
