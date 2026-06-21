import { memoryStore } from "../store/memoryStore";
import { OrderService } from "./OrderService";
import { InventoryService } from "./InventoryService";

export interface SandboxPayParams {
  orderId: string;
  paymentMethod: "alipay" | "wechat" | "card";
}

export interface SandboxPayResult {
  success: boolean;
  orderId: string;
  transactionId: string;
  amount: number;
  paidAt: string;
  isIdempotent: boolean;
  message?: string;
}

export interface SandboxRefundParams {
  orderId: string;
  reason?: string;
}

export interface SandboxRefundResult {
  success: boolean;
  orderId: string;
  refundTransactionId: string;
  refundAmount: number;
  refundedAt: string;
  isIdempotent: boolean;
  message?: string;
}

export const PaymentService = {
  sandboxPay(params: SandboxPayParams): SandboxPayResult {
    const { orderId, paymentMethod } = params;

    const idempotencyKey = `payment:pay:${orderId}`;

    if (memoryStore.isIdempotent(idempotencyKey)) {
      const cached = memoryStore.getIdempotencyData(idempotencyKey) as SandboxPayResult;
      if (cached) {
        return { ...cached, isIdempotent: true };
      }
    }

    const order = memoryStore.getOrderById(orderId);
    if (!order) {
      const result: SandboxPayResult = {
        success: false,
        orderId,
        transactionId: "",
        amount: 0,
        paidAt: "",
        isIdempotent: false,
        message: "订单不存在",
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    if (order.status !== "pending_payment") {
      const result: SandboxPayResult = {
        success: false,
        orderId,
        transactionId: "",
        amount: order.totalAmount,
        paidAt: "",
        isIdempotent: false,
        message: `订单状态不允许支付: ${order.status}`,
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    const skuItems = order.items.flatMap((item) => {
      const product = memoryStore.getProductById(item.productId);
      if (!product) return [];
      return product.flowers.map((f) => ({
        skuId: f.skuId,
        quantity: f.quantity * item.quantity,
      }));
    });

    const reserveResult = InventoryService.reserveInventory(orderId, skuItems);
    if (!reserveResult.success) {
      const result: SandboxPayResult = {
        success: false,
        orderId,
        transactionId: "",
        amount: order.totalAmount,
        paidAt: "",
        isIdempotent: false,
        message: reserveResult.message || "库存不足，支付失败",
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    const transactionId = `TXN${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const paidAt = new Date().toISOString();

    OrderService.updateOrderStatus(orderId, "paid", `支付成功（${paymentMethod}）`);

    InventoryService.confirmDeduction(orderId);

    const result: SandboxPayResult = {
      success: true,
      orderId,
      transactionId,
      amount: order.totalAmount,
      paidAt,
      isIdempotent: false,
      message: "支付成功",
    };

    memoryStore.setIdempotency(idempotencyKey, result);
    return result;
  },

  sandboxRefund(params: SandboxRefundParams): SandboxRefundResult {
    const { orderId } = params;

    const idempotencyKey = `payment:refund:${orderId}`;

    if (memoryStore.isIdempotent(idempotencyKey)) {
      const cached = memoryStore.getIdempotencyData(idempotencyKey) as SandboxRefundResult;
      if (cached) {
        return { ...cached, isIdempotent: true };
      }
    }

    const order = memoryStore.getOrderById(orderId);
    if (!order) {
      const result: SandboxRefundResult = {
        success: false,
        orderId,
        refundTransactionId: "",
        refundAmount: 0,
        refundedAt: "",
        isIdempotent: false,
        message: "订单不存在",
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    if (order.status === "refunded" || order.status === "cancelled") {
      const result: SandboxRefundResult = {
        success: false,
        orderId,
        refundTransactionId: "",
        refundAmount: 0,
        refundedAt: "",
        isIdempotent: false,
        message: "订单已退款或已取消",
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    const refundTransactionId = `RFN${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const refundedAt = new Date().toISOString();
    const refundAmount = order.totalAmount;

    const orderResult = OrderService.refund(orderId);
    if (!orderResult.success) {
      const result: SandboxRefundResult = {
        success: false,
        orderId,
        refundTransactionId: "",
        refundAmount: 0,
        refundedAt: "",
        isIdempotent: false,
        message: orderResult.message || "退款失败",
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    const result: SandboxRefundResult = {
      success: true,
      orderId,
      refundTransactionId,
      refundAmount,
      refundedAt,
      isIdempotent: false,
      message: "退款成功",
    };

    memoryStore.setIdempotency(idempotencyKey, result);
    return result;
  },
};
