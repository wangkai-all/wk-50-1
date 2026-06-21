import { Router, type Request, type Response } from "express";
import { DeliveryService } from "../services/index.js";
import type { DispatchParams } from "../services/DeliveryService.js";

const router = Router();

router.get("/delivery/slots", async (req: Request, res: Response): Promise<void> => {
  try {
    const { date } = req.query as { date?: string };

    const slots = DeliveryService.getDeliverySlots({ date });

    res.status(200).json({
      success: true,
      data: slots,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取配送时段失败",
    });
  }
});

router.post("/delivery/assign", async (req: Request, res: Response): Promise<void> => {
  try {
    const params = req.body as DispatchParams;

    if (!params.orderId) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 是必需的",
      });
      return;
    }

    const result = DeliveryService.dispatchOrder(params);

    if (!result) {
      res.status(400).json({
        success: false,
        message: "派单失败：订单不存在、状态不正确或无可用骑手",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "派单成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "派单失败",
    });
  }
});

router.post("/delivery/rider/accept", async (req: Request, res: Response): Promise<void> => {
  try {
    const { riderId, assignmentId } = req.body as { riderId: string; assignmentId: string };

    if (!riderId || !assignmentId) {
      res.status(400).json({
        success: false,
        message: "参数错误：riderId 和 assignmentId 是必需的",
      });
      return;
    }

    const result = DeliveryService.riderAcceptOrder(riderId, assignmentId);

    if (!result) {
      res.status(400).json({
        success: false,
        message: "接单失败：任务不存在、状态不正确或骑手不匹配",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "骑手接单成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "骑手接单失败",
    });
  }
});

router.post("/delivery/picked", async (req: Request, res: Response): Promise<void> => {
  try {
    const { riderId, assignmentId } = req.body as { riderId: string; assignmentId: string };

    if (!riderId || !assignmentId) {
      res.status(400).json({
        success: false,
        message: "参数错误：riderId 和 assignmentId 是必需的",
      });
      return;
    }

    const result = DeliveryService.riderPickUp(riderId, assignmentId);

    if (!result) {
      res.status(400).json({
        success: false,
        message: "取货失败：任务不存在、状态不正确或骑手不匹配",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "取货成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "取货失败",
    });
  }
});

router.post("/delivery/delivered", async (req: Request, res: Response): Promise<void> => {
  try {
    const { riderId, assignmentId } = req.body as { riderId: string; assignmentId: string };

    if (!riderId || !assignmentId) {
      res.status(400).json({
        success: false,
        message: "参数错误：riderId 和 assignmentId 是必需的",
      });
      return;
    }

    const result = DeliveryService.riderDeliver(riderId, assignmentId);

    if (!result) {
      res.status(400).json({
        success: false,
        message: "送达失败：任务不存在、状态不正确或骑手不匹配",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: result,
      message: "送达成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "送达失败",
    });
  }
});

router.get("/delivery/riders", async (req: Request, res: Response): Promise<void> => {
  try {
    const riders = DeliveryService.getRiderList();

    res.status(200).json({
      success: true,
      data: riders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取骑手列表失败",
    });
  }
});

router.get("/delivery/assignments", async (req: Request, res: Response): Promise<void> => {
  try {
    const assignments = DeliveryService.getAllAssignments();

    res.status(200).json({
      success: true,
      data: assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取配送任务列表失败",
    });
  }
});

export default router;
