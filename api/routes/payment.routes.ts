import { Router, type Request, type Response } from "express";
import { PaymentService } from "../services/index.js";
import type { SandboxPayParams, SandboxRefundParams } from "../services/PaymentService.js";

const router = Router();

router.post("/payment/sandbox/pay", async (req: Request, res: Response): Promise<void> => {
  try {
    const params = req.body as SandboxPayParams;

    if (!params.orderId || !params.paymentMethod) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 和 paymentMethod 是必需的",
      });
      return;
    }

    const result = PaymentService.sandboxPay(params);

    res.status(200).json({
      success: result.success,
      data: result,
      message: result.message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "支付失败",
    });
  }
});

router.post("/payment/sandbox/refund", async (req: Request, res: Response): Promise<void> => {
  try {
    const params = req.body as SandboxRefundParams;

    if (!params.orderId) {
      res.status(400).json({
        success: false,
        message: "参数错误：orderId 是必需的",
      });
      return;
    }

    const result = PaymentService.sandboxRefund(params);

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
