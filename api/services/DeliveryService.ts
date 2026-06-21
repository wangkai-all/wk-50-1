import type {
  DeliverySlot,
  Order,
  Rider,
  DeliveryAssignment,
  DeliveryAssignmentStatus,
} from "../../shared/types";
import { memoryStore } from "../store/memoryStore";
import { OrderService } from "./OrderService";

export interface DeliverySlotsQuery {
  date?: string;
}

export interface DispatchParams {
  orderId: string;
  requireColdChain?: boolean;
}

export interface PhotoUploadParams {
  orderId: string;
  photoUrl: string;
}

export const DeliveryService = {
  getDeliverySlots(query: DeliverySlotsQuery = {}): DeliverySlot[] {
    if (query.date) {
      return memoryStore.getDeliverySlotsByDate(query.date);
    }
    return memoryStore.getAllDeliverySlots();
  },

  bookDeliverySlot(slotId: string): DeliverySlot | undefined {
    return memoryStore.bookDeliverySlot(slotId);
  },

  cancelDeliverySlot(slotId: string): DeliverySlot | undefined {
    return memoryStore.cancelDeliverySlot(slotId);
  },

  dispatchOrder(params: DispatchParams): DeliveryAssignment | undefined {
    const { orderId, requireColdChain = false } = params;

    const order = memoryStore.getOrderById(orderId);
    if (!order) return undefined;

    if (order.status !== "completed_making" && order.status !== "pending_rider") {
      return undefined;
    }

    const availableRiders = memoryStore.getAvailableRiders(requireColdChain);
    if (availableRiders.length === 0) return undefined;

    const rider = availableRiders[0];
    const distanceKm = 2 + Math.random() * 5;
    const estimatedMinutes = Math.round(20 + distanceKm * 5);

    const assignment = memoryStore.createDeliveryAssignment({
      orderId,
      order,
      riderId: rider.id,
      rider,
      distanceKm,
      estimatedMinutes,
      requireColdChain,
      status: "assigned",
    });

    memoryStore.updateRider(rider.id, { status: "picking" });
    OrderService.updateOrderStatus(orderId, "pending_rider", "订单已派单，等待骑手接单");

    return assignment;
  },

  riderAcceptOrder(riderId: string, assignmentId: string): DeliveryAssignment | undefined {
    const assignment = memoryStore.getDeliveryAssignmentById(assignmentId);
    if (!assignment || assignment.status !== "assigned") return undefined;
    if (assignment.riderId !== riderId) return undefined;

    const rider = memoryStore.getRiderById(riderId);
    if (!rider) return undefined;

    memoryStore.updateRider(riderId, { status: "picking" });

    const updated = memoryStore.updateDeliveryAssignment(assignmentId, { status: "assigned" });

    OrderService.updateOrderStatus(
      assignment.orderId,
      "rider_accepted",
      `骑手 ${rider.name} 已接单，正在前往取货`
    );

    return updated;
  },

  riderPickUp(riderId: string, assignmentId: string): DeliveryAssignment | undefined {
    const assignment = memoryStore.getDeliveryAssignmentById(assignmentId);
    if (!assignment || assignment.status !== "assigned") return undefined;
    if (assignment.riderId !== riderId) return undefined;

    const rider = memoryStore.getRiderById(riderId);
    if (!rider) return undefined;

    memoryStore.updateRider(riderId, { status: "delivering" });

    const updated = memoryStore.updateDeliveryAssignment(assignmentId, { status: "picked" });

    OrderService.updateOrderStatus(
      assignment.orderId,
      "picked_up",
      `骑手 ${rider.name} 已取货，正在配送中`
    );

    return updated;
  },

  riderDeliver(riderId: string, assignmentId: string): DeliveryAssignment | undefined {
    const assignment = memoryStore.getDeliveryAssignmentById(assignmentId);
    if (!assignment || assignment.status !== "picked") return undefined;
    if (assignment.riderId !== riderId) return undefined;

    const rider = memoryStore.getRiderById(riderId);
    if (!rider) return undefined;

    memoryStore.updateRider(riderId, { status: "idle", completedDeliveries: rider.completedDeliveries + 1 });

    const updated = memoryStore.updateDeliveryAssignment(assignmentId, { status: "completed" });

    OrderService.updateOrderStatus(
      assignment.orderId,
      "delivered",
      `骑手 ${rider.name} 已送达`
    );

    return updated;
  },

  uploadDeliveryPhoto(params: PhotoUploadParams): Order | undefined {
    const { orderId, photoUrl } = params;

    const order = memoryStore.getOrderById(orderId);
    if (!order) return undefined;

    const photoPlaceholder = {
      status: "uploaded" as const,
      url: photoUrl,
      uploadedAt: new Date().toISOString(),
    };

    const updated = memoryStore.updateOrder(orderId, { photoPlaceholder });

    if (updated && updated.status === "delivered") {
      OrderService.updateOrderStatus(orderId, "completed", "订单已完成，照片已回传");
    }

    return memoryStore.getOrderById(orderId);
  },

  getAssignmentsByRider(riderId: string): DeliveryAssignment[] {
    return memoryStore.getDeliveryAssignmentsByRider(riderId);
  },

  getPendingAssignments(): DeliveryAssignment[] {
    return memoryStore.getPendingDeliveryAssignments();
  },

  getRiderList(): Rider[] {
    return memoryStore.getAllRiders();
  },

  getRiderById(riderId: string): Rider | undefined {
    return memoryStore.getRiderById(riderId);
  },

  getAllAssignments(): DeliveryAssignment[] {
    return memoryStore.getAllDeliveryAssignments();
  },
};
