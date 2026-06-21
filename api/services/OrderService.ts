import type { Order, OrderStatus, OrderItem, GreetingCard } from "../../shared/types";
import { memoryStore } from "../store/memoryStore";
import { InventoryService } from "./InventoryService";

export interface CreateOrderParams {
  userId: string;
  userName: string;
  userPhone: string;
  userAddress: string;
  items: OrderItem[];
  totalAmount: number;
  deliverySlotId: string;
  greetingCard?: GreetingCard;
  isAnonymous: boolean;
  message?: string;
}

export interface OrderListParams {
  userId?: string;
  status?: OrderStatus;
  page?: number;
  pageSize?: number;
}

export interface OrderListResult {
  list: Order[];
  total: number;
  page: number;
  pageSize: number;
}

export interface RefundResult {
  success: boolean;
  orderId: string;
  refundAmount: number;
  message?: string;
}

export const OrderService = {
  createOrder(params: CreateOrderParams): Order | null {
    const idempotencyKey = `order:create:${params.userId}:${Date.now()}`;

    if (memoryStore.isIdempotent(idempotencyKey)) {
      const cached = memoryStore.getIdempotencyData(idempotencyKey) as Order | null;
      return cached;
    }

    const order = memoryStore.createOrder({
      userId: params.userId,
      userName: params.userName,
      userPhone: params.userPhone,
      userAddress: params.userAddress,
      items: params.items,
      totalAmount: params.totalAmount,
      status: "pending_payment",
      deliverySlotId: params.deliverySlotId,
      greetingCard: params.greetingCard,
      isAnonymous: params.isAnonymous,
      message: params.message,
      trackingEvents: [
        {
          status: "pending_payment",
          time: new Date().toISOString(),
          description: "订单已创建，等待支付",
        },
      ],
    });

    memoryStore.setIdempotency(idempotencyKey, order);
    return order;
  },

  getOrderList(params: OrderListParams = {}): OrderListResult {
    const { userId, status, page = 1, pageSize = 20 } = params;

    let orders = userId
      ? memoryStore.getOrdersByUserId(userId)
      : memoryStore.getAllOrders().sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

    if (status) {
      orders = orders.filter((o) => o.status === status);
    }

    const total = orders.length;
    const start = (page - 1) * pageSize;
    const list = orders.slice(start, start + pageSize).map((order) => {
      const slot = memoryStore.getDeliverySlotById(order.deliverySlotId);
      return { ...order, deliverySlot: slot };
    });

    return { list, total, page, pageSize };
  },

  getOrderDetail(id: string): Order | undefined {
    const order = memoryStore.getOrderById(id);
    if (!order) return undefined;

    const slot = memoryStore.getDeliverySlotById(order.deliverySlotId);
    return { ...order, deliverySlot: slot };
  },

  updateOrderStatus(id: string, status: OrderStatus, description?: string): Order | undefined {
    const order = memoryStore.getOrderById(id);
    if (!order) return undefined;

    const trackingEvents = order.trackingEvents || [];
    trackingEvents.push({
      status,
      time: new Date().toISOString(),
      description: description || `订单状态更新为: ${status}`,
    });

    return memoryStore.updateOrder(id, { status, trackingEvents });
  },

  refund(id: string): RefundResult {
    const order = memoryStore.getOrderById(id);
    if (!order) {
      return { success: false, orderId: id, refundAmount: 0, message: "订单不存在" };
    }

    if (order.status === "refunded" || order.status === "cancelled") {
      return {
        success: false,
        orderId: id,
        refundAmount: 0,
        message: "订单已退款或已取消",
      };
    }

    const refundAmount = order.totalAmount;

    const updated = memoryStore.updateOrder(id, { status: "refunded" });
    if (!updated) {
      return { success: false, orderId: id, refundAmount: 0, message: "退款失败" };
    }

    InventoryService.releaseInventory(id);

    return {
      success: true,
      orderId: id,
      refundAmount,
      message: "退款成功",
    };
  },
};
