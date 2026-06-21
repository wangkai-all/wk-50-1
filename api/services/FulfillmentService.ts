import type {
  Order,
  Florist,
  SubstitutionRecord,
  SubstitutionStatus,
  DashboardStats,
} from "../../shared/types";
import { memoryStore } from "../store/memoryStore";
import { OrderService } from "./OrderService";

export interface SubstitutionCheckResult {
  needSubstitution: boolean;
  orderId: string;
  shortageSkus: { skuId: string; skuName: string; requested: number; available: number }[];
}

export interface SubstitutionNotifyResult {
  success: boolean;
  isIdempotent: boolean;
  record?: SubstitutionRecord;
  message?: string;
}

export interface SubstitutionConfirmParams {
  recordId: string;
  accepted: boolean;
}

export const FulfillmentService = {
  getPendingFloristOrders(): Order[] {
    const allOrders = memoryStore.getAllOrders();
    return allOrders
      .filter((o) => o.status === "pending_florist")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((order) => {
        const slot = memoryStore.getDeliverySlotById(order.deliverySlotId);
        return { ...order, deliverySlot: slot };
      });
  },

  getAvailableFlorists(): Florist[] {
    return memoryStore.getAvailableFlorists();
  },

  acceptOrder(floristId: string, orderId: string): Order | undefined {
    const florist = memoryStore.getFloristById(floristId);
    if (!florist) return undefined;

    const order = memoryStore.getOrderById(orderId);
    if (!order || order.status !== "pending_florist") return undefined;

    memoryStore.assignOrderToFlorist(floristId, orderId);

    return OrderService.updateOrderStatus(
      orderId,
      "florist_accepted",
      `花艺师 ${florist.name} 已接单`
    );
  },

  updateMakingStatus(orderId: string, status: "florist_accepted" | "making" | "completed_making"): Order | undefined {
    const order = memoryStore.getOrderById(orderId);
    if (!order) return undefined;

    const validTransitions: Record<string, string[]> = {
      florist_accepted: ["making"],
      making: ["completed_making"],
      completed_making: [],
    };

    const currentStatus = order.status;
    if (!validTransitions[currentStatus]?.includes(status)) {
      return undefined;
    }

    let description = "";
    switch (status) {
      case "making":
        description = "花艺师开始制作";
        break;
      case "completed_making":
        description = "花艺制作完成，等待骑手取货";
        if (order.floristId) {
          memoryStore.completeFloristOrder(order.floristId);
        }
        break;
    }

    return OrderService.updateOrderStatus(orderId, status, description);
  },

  checkSubstitution(orderId: string): SubstitutionCheckResult {
    const order = memoryStore.getOrderById(orderId);
    if (!order) {
      return { needSubstitution: false, orderId, shortageSkus: [] };
    }

    const shortageSkus: SubstitutionCheckResult["shortageSkus"] = [];

    for (const item of order.items) {
      const product = memoryStore.getProductById(item.productId);
      if (!product) continue;

      for (const flower of product.flowers) {
        const requiredQty = flower.quantity * item.quantity;
        const available = memoryStore.getAvailableQuantity(flower.skuId);

        if (available < requiredQty) {
          const sku = memoryStore.getFlowerSkuById(flower.skuId);
          shortageSkus.push({
            skuId: flower.skuId,
            skuName: sku?.name || flower.skuId,
            requested: requiredQty,
            available,
          });
        }
      }
    }

    return {
      needSubstitution: shortageSkus.length > 0,
      orderId,
      shortageSkus,
    };
  },

  notifySubstitution(orderId: string): SubstitutionNotifyResult {
    const idempotencyKey = `substitution:notify:${orderId}`;

    if (memoryStore.isIdempotent(idempotencyKey)) {
      const cached = memoryStore.getIdempotencyData(idempotencyKey) as SubstitutionNotifyResult;
      if (cached) {
        return { ...cached, isIdempotent: true };
      }
    }

    const order = memoryStore.getOrderById(orderId);
    if (!order) {
      const result: SubstitutionNotifyResult = {
        success: false,
        isIdempotent: false,
        message: "订单不存在",
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    const checkResult = FulfillmentService.checkSubstitution(orderId);
    if (!checkResult.needSubstitution) {
      const result: SubstitutionNotifyResult = {
        success: false,
        isIdempotent: false,
        message: "无需替换",
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    const existingRecords = memoryStore.getSubstitutionRecordsByOrder(orderId);
    const pendingRecord = existingRecords.find((r) => r.status === "pending_user");
    if (pendingRecord) {
      const result: SubstitutionNotifyResult = {
        success: true,
        isIdempotent: false,
        record: pendingRecord,
        message: "已存在待确认的替换记录",
      };
      memoryStore.setIdempotency(idempotencyKey, result);
      return result;
    }

    const originalSkus: SubstitutionRecord["originalSkus"] = [];
    const substituteSkus: SubstitutionRecord["substituteSkus"] = [];
    let totalPriceAdjustment = 0;

    for (const shortage of checkResult.shortageSkus) {
      const rule = memoryStore.getSubstitutionRuleBySku(shortage.skuId);
      originalSkus.push({
        skuId: shortage.skuId,
        skuName: shortage.skuName,
        quantity: shortage.requested,
      });

      if (rule) {
        totalPriceAdjustment += rule.priceAdjustment;
        for (const subSkuId of rule.substituteSkuIds) {
          const subSku = memoryStore.getFlowerSkuById(subSkuId);
          substituteSkus.push({
            skuId: subSkuId,
            skuName: subSku?.name || subSkuId,
            quantity: Math.ceil(shortage.requested / rule.substituteSkuIds.length),
          });
        }
      }
    }

    const notificationKey = `notif:${orderId}:${Date.now()}`;
    const initialStatus: SubstitutionStatus = originalSkus.every((os) => {
      const rule = memoryStore.getSubstitutionRuleBySku(os.skuId);
      return rule?.autoConfirm;
    })
      ? "auto_confirmed"
      : "pending_user";

    const record = memoryStore.createSubstitutionRecord({
      orderId,
      originalSkus,
      substituteSkus,
      status: initialStatus,
      notificationIdempotencyKey: notificationKey,
      notifiedAt: new Date().toISOString(),
      confirmedAt: initialStatus === "auto_confirmed" ? new Date().toISOString() : undefined,
      priceAdjustment: totalPriceAdjustment,
    });

    memoryStore.updateOrder(orderId, { substitution: record });

    const result: SubstitutionNotifyResult = {
      success: true,
      isIdempotent: false,
      record,
      message: initialStatus === "auto_confirmed" ? "已自动确认替换" : "已通知用户确认替换",
    };

    memoryStore.setIdempotency(idempotencyKey, result);
    return result;
  },

  confirmSubstitution(params: SubstitutionConfirmParams): SubstitutionRecord | undefined {
    const { recordId, accepted } = params;

    const record = memoryStore.getSubstitutionRecordById(recordId);
    if (!record) return undefined;

    if (record.status !== "pending_user") return record;

    const newStatus: SubstitutionStatus = accepted ? "user_confirmed" : "rejected";

    const updated = memoryStore.updateSubstitutionRecord(recordId, {
      status: newStatus,
      confirmedAt: new Date().toISOString(),
    });

    if (updated) {
      memoryStore.updateOrder(record.orderId, { substitution: updated });
    }

    return updated;
  },

  getSubstitutionList(): SubstitutionRecord[] {
    return memoryStore.getAllSubstitutionRecords();
  },

  getStats(): DashboardStats {
    return memoryStore.getDashboardStats();
  },
};
