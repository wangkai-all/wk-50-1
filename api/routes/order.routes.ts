import { Router, type Request, type Response } from "express";
import { OrderService } from "../services/index.js";
import type { CreateOrderParams, OrderListParams } from "../services/OrderService.js";
import type { OrderStatus } from "../../shared/types.js";

const router = Router();

router.post("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const params = req.body as CreateOrderParams;

    if (!params.userId || !params.userName || !params.userPhone || !params.userAddress ||
        !params.items || !Array.isArray(params.items) || params.items.length === 0 ||
        params.totalAmount === undefined || !params.deliverySlotId) {
      res.status(400).json({
        success: false,
        message: "参数错误：缺少必需字段",
      });
      return;
    }

    const order = OrderService.createOrder(params);

    if (!order) {
      res.status(500).json({
        success: false,
        message: "创建订单失败",
      });
      return;
    }

    res.status(201).json({
      success: true,
      data: order,
      message: "订单创建成功",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "创建订单失败",
    });
  }
});

router.get("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, status, page, pageSize } = req.query as OrderListParams;

    const result = OrderService.getOrderList({
      userId: userId as string | undefined,
      status: status as OrderStatus | undefined,
      page: page ? parseInt(String(page), 10) : undefined,
      pageSize: pageSize ? parseInt(String(pageSize), 10) : undefined,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取订单列表失败",
    });
  }
});

router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const order = OrderService.getOrderDetail(id);

    if (!order) {
      res.status(404).json({
        success: false,
        message: "订单不存在",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "获取订单详情失败",
    });
  }
});

router.post("/:id/refund", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const result = OrderService.refund(id);

    res.status(200).json({
      success: result.success,
      data: result,
      message: result.message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "退款失败",
    });
  }
});

export default router;
