import type { StoreInventory } from "../../shared/types";
import { memoryStore } from "../store/memoryStore";

export interface InventoryItem {
  skuId: string;
  quantity: number;
}

export interface ReserveResult {
  success: boolean;
  orderId: string;
  lockedItems: InventoryItem[];
  failedItems?: { skuId: string; skuName: string; requested: number; available: number }[];
  message?: string;
}

export interface WastageRecord {
  skuId: string;
  quantity: number;
  reason: string;
}

export const InventoryService = {
  getInventoryList(storeId?: string): StoreInventory[] {
    if (storeId) {
      return memoryStore.getInventoriesByStore(storeId);
    }
    return memoryStore.getAllStoreInventories();
  },

  getInventoryBySku(skuId: string): StoreInventory | undefined {
    return memoryStore.getInventoryBySku(skuId);
  },

  getAvailableQuantity(skuId: string): number {
    return memoryStore.getAvailableQuantity(skuId);
  },

  reserveInventory(orderId: string, items: InventoryItem[]): ReserveResult {
    const idempotencyKey = `reserve:${orderId}`;

    if (memoryStore.isIdempotent(idempotencyKey)) {
      const cachedResult = memoryStore.getIdempotencyData(idempotencyKey) as ReserveResult;
      if (cachedResult) {
        return cachedResult;
      }
    }

    const lockedItems: InventoryItem[] = [];
    const failedItems: ReserveResult["failedItems"] = [];

    for (const item of items) {
      const inv = memoryStore.getInventoryBySku(item.skuId);
      if (!inv) {
        failedItems.push({
          skuId: item.skuId,
          skuName: "未知SKU",
          requested: item.quantity,
          available: 0,
        });
        continue;
      }

      const available = memoryStore.getAvailableQuantity(item.skuId);
      if (available < item.quantity) {
        failedItems.push({
          skuId: item.skuId,
          skuName: inv.skuName,
          requested: item.quantity,
          available,
        });
        continue;
      }

      const locked = memoryStore.lockInventory(orderId, item.skuId, item.quantity);
      if (locked) {
        lockedItems.push(item);
      } else {
        failedItems.push({
          skuId: item.skuId,
          skuName: inv.skuName,
          requested: item.quantity,
          available,
        });
      }
    }

    let success = failedItems.length === 0;
    let message: string | undefined;

    if (!success && lockedItems.length > 0) {
      memoryStore.unlockInventory(orderId);
      lockedItems.length = 0;
      message = "库存预扣失败，部分商品库存不足";
    } else if (success) {
      message = "库存预扣成功";
    } else {
      message = "库存预扣失败，所有商品库存不足";
    }

    const result: ReserveResult = {
      success,
      orderId,
      lockedItems: success ? lockedItems : [],
      failedItems: failedItems.length > 0 ? failedItems : undefined,
      message,
    };

    memoryStore.setIdempotency(idempotencyKey, result);
    return result;
  },

  confirmDeduction(orderId: string): boolean {
    return memoryStore.confirmInventoryLock(orderId);
  },

  releaseInventory(orderId: string): boolean {
    return memoryStore.unlockInventory(orderId);
  },

  recordWastage(records: WastageRecord[]): { success: boolean; updated: number; failed: WastageRecord[] } {
    let updated = 0;
    const failed: WastageRecord[] = [];

    for (const record of records) {
      const inv = memoryStore.getInventoryBySku(record.skuId);
      if (!inv) {
        failed.push(record);
        continue;
      }

      const inventoryId = inv.id;
      const newWastage = inv.wastage + record.quantity;
      const newQuantity = Math.max(0, inv.quantity - record.quantity);

      const updatedInv = memoryStore.updateStoreInventory(inventoryId, {
        quantity: newQuantity,
        wastage: newWastage,
      });

      if (updatedInv) {
        updated++;
      } else {
        failed.push(record);
      }
    }

    return {
      success: failed.length === 0,
      updated,
      failed,
    };
  },

  getLowStockAlerts(threshold: number = 50): StoreInventory[] {
    return memoryStore.getLowStockAlerts(threshold);
  },
};
