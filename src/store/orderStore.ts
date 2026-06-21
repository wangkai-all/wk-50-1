import { create } from "zustand";
import type {
  Order,
  OrderStatus,
  SubstitutionRecord,
  DeliveryAssignment,
  DashboardStats,
} from "../../shared/types";
import {
  ordersApi,
  fulfillmentApi,
  substitutionApi,
  deliveryApi,
  paymentApi,
  CreateOrderRequest,
  SandboxPayRequest,
  SandboxRefundRequest,
} from "../api/endpoints";

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  pendingOrders: Order[];
  substitutions: SubstitutionRecord[];
  deliveryAssignments: DeliveryAssignment[];
  dashboardStats: DashboardStats | null;
  isLoading: boolean;
  error: string | null;

  fetchOrders: (status?: OrderStatus) => Promise<void>;
  fetchOrderDetail: (orderId: string) => Promise<Order | null>;
  createOrder: (data: CreateOrderRequest) => Promise<Order | null>;
  refundOrder: (orderId: string, reason: string) => Promise<boolean>;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    description?: string
  ) => Promise<boolean>;

  sandboxPay: (data: SandboxPayRequest) => Promise<boolean>;
  sandboxRefund: (data: SandboxRefundRequest) => Promise<boolean>;

  fetchPendingOrders: () => Promise<void>;
  acceptOrder: (orderId: string, floristId: string) => Promise<boolean>;
  fetchDashboardStats: () => Promise<void>;

  checkSubstitution: (
    orderId: string
  ) => Promise<{
    needsSubstitution: boolean;
    unavailableSkus: { skuId: string; skuName: string; quantity: number }[];
  } | null>;
  notifySubstitution: (
    orderId: string
  ) => Promise<SubstitutionRecord | null>;
  confirmSubstitution: (
    recordId: string,
    accepted: boolean
  ) => Promise<SubstitutionRecord | null>;
  fetchSubstitutions: () => Promise<void>;

  fetchPendingAssignments: () => Promise<void>;
  assignDelivery: (orderId: string) => Promise<boolean>;
  fetchDeliveryAssignments: () => Promise<void>;
  riderAcceptDelivery: (riderId: string, assignmentId: string) => Promise<boolean>;
  riderPickUp: (riderId: string, assignmentId: string) => Promise<boolean>;
  riderDeliver: (riderId: string, assignmentId: string, photoUrl?: string) => Promise<boolean>;
  updateDeliveryStatus: (assignmentId: string, status: string) => Promise<boolean>;

  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  clearCurrentOrder: () => void;
}

export const useOrderStore = create<OrderState>()((set, get) => ({
  orders: [],
  currentOrder: null,
  pendingOrders: [],
  substitutions: [],
  deliveryAssignments: [],
  dashboardStats: null,
  isLoading: false,
  error: null,

  fetchOrders: async (status) => {
    set({ isLoading: true, error: null });
    try {
      const orders = await ordersApi.list(status);
      set({ orders, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "获取订单列表失败",
        isLoading: false,
      });
    }
  },

  fetchOrderDetail: async (orderId) => {
    set({ isLoading: true, error: null });
    try {
      const order = await ordersApi.detail(orderId);
      set({ currentOrder: order, isLoading: false });
      return order;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "获取订单详情失败",
        isLoading: false,
      });
      return null;
    }
  },

  createOrder: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const order = await ordersApi.create(data);
      set((state) => ({
        orders: [order, ...state.orders],
        currentOrder: order,
        isLoading: false,
      }));
      return order;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "创建订单失败",
        isLoading: false,
      });
      return null;
    }
  },

  refundOrder: async (orderId, reason) => {
    set({ isLoading: true, error: null });
    try {
      const order = await ordersApi.refund(orderId, reason);
      set((state) => ({
        orders: state.orders.map((o) => (o.id === orderId ? order : o)),
        currentOrder:
          state.currentOrder?.id === orderId ? order : state.currentOrder,
        isLoading: false,
      }));
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "退款失败",
        isLoading: false,
      });
      return false;
    }
  },

  updateOrderStatus: async (orderId, status, description) => {
    set({ isLoading: true, error: null });
    try {
      const order = await ordersApi.updateStatus(orderId, status, description);
      set((state) => ({
        orders: state.orders.map((o) => (o.id === orderId ? order : o)),
        currentOrder:
          state.currentOrder?.id === orderId ? order : state.currentOrder,
        pendingOrders: state.pendingOrders.map((o) =>
          o.id === orderId ? order : o
        ),
        isLoading: false,
      }));
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "更新订单状态失败",
        isLoading: false,
      });
      return false;
    }
  },

  sandboxPay: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await paymentApi.sandboxPay(data);
      set({ isLoading: false });
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "支付失败",
        isLoading: false,
      });
      return false;
    }
  },

  sandboxRefund: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await paymentApi.sandboxRefund(data);
      set({ isLoading: false });
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "退款失败",
        isLoading: false,
      });
      return false;
    }
  },

  fetchPendingOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const orders = await fulfillmentApi.pendingOrders();
      set({ pendingOrders: orders, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "获取待处理订单失败",
        isLoading: false,
      });
    }
  },

  acceptOrder: async (orderId, floristId) => {
    set({ isLoading: true, error: null });
    try {
      const order = await fulfillmentApi.acceptOrder({ floristId, orderId });
      set((state) => ({
        pendingOrders: state.pendingOrders.filter((o) => o.id !== orderId),
        orders: state.orders.map((o) => (o.id === orderId ? order : o)),
        currentOrder:
          state.currentOrder?.id === orderId ? order : state.currentOrder,
        isLoading: false,
      }));
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "接单失败",
        isLoading: false,
      });
      return false;
    }
  },

  fetchDashboardStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const stats = await fulfillmentApi.dashboardStats();
      set({ dashboardStats: stats, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "获取统计数据失败",
        isLoading: false,
      });
    }
  },

  checkSubstitution: async (orderId) => {
    set({ error: null });
    try {
      const result = await substitutionApi.check(orderId);
      return result;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "检查替换失败",
      });
      return null;
    }
  },

  notifySubstitution: async (orderId) => {
    set({ isLoading: true, error: null });
    try {
      const record = await substitutionApi.notify({ orderId });
      set((state) => ({
        substitutions: [record, ...state.substitutions],
        isLoading: false,
      }));
      return record;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "通知替换失败",
        isLoading: false,
      });
      return null;
    }
  },

  confirmSubstitution: async (recordId, accepted) => {
    set({ isLoading: true, error: null });
    try {
      const record = await substitutionApi.confirm({ recordId, accepted });
      set((state) => ({
        substitutions: state.substitutions.map((s) =>
          s.id === recordId ? record : s
        ),
        isLoading: false,
      }));
      return record;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "确认替换失败",
        isLoading: false,
      });
      return null;
    }
  },

  fetchSubstitutions: async () => {
    set({ isLoading: true, error: null });
    try {
      const substitutions = await substitutionApi.list();
      set({ substitutions, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "获取替换记录失败",
        isLoading: false,
      });
    }
  },

  fetchPendingAssignments: async () => {
    set({ isLoading: true, error: null });
    try {
      const assignments = await deliveryApi.pendingAssignments();
      set({ deliveryAssignments: assignments, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "获取待派单失败",
        isLoading: false,
      });
    }
  },

  assignDelivery: async (orderId) => {
    set({ isLoading: true, error: null });
    try {
      const assignment = await deliveryApi.assign({ orderId });
      set((state) => ({
        deliveryAssignments: state.deliveryAssignments.map((d) =>
          d.orderId === orderId ? assignment : d
        ),
        isLoading: false,
      }));
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "派单失败",
        isLoading: false,
      });
      return false;
    }
  },

  fetchDeliveryAssignments: async () => {
    set({ isLoading: true, error: null });
    try {
      const assignments = await deliveryApi.list();
      set({ deliveryAssignments: assignments, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "获取配送列表失败",
        isLoading: false,
      });
    }
  },

  riderAcceptDelivery: async (riderId, assignmentId) => {
    set({ isLoading: true, error: null });
    try {
      const assignment = await deliveryApi.riderAccept({ riderId, assignmentId });
      set((state) => ({
        deliveryAssignments: state.deliveryAssignments.map((d) =>
          d.id === assignmentId ? assignment : d
        ),
        isLoading: false,
      }));
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "骑手接单失败",
        isLoading: false,
      });
      return false;
    }
  },

  riderPickUp: async (riderId, assignmentId) => {
    set({ isLoading: true, error: null });
    try {
      const assignment = await deliveryApi.riderPickUp({ riderId, assignmentId });
      set((state) => ({
        deliveryAssignments: state.deliveryAssignments.map((d) =>
          d.id === assignmentId ? assignment : d
        ),
        isLoading: false,
      }));
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "取货失败",
        isLoading: false,
      });
      return false;
    }
  },

  riderDeliver: async (riderId, assignmentId, photoUrl) => {
    set({ isLoading: true, error: null });
    try {
      const assignment = await deliveryApi.riderDeliver({ riderId, assignmentId, photoUrl });
      set((state) => ({
        deliveryAssignments: state.deliveryAssignments.map((d) =>
          d.id === assignmentId ? assignment : d
        ),
        isLoading: false,
      }));
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "送达失败",
        isLoading: false,
      });
      return false;
    }
  },

  updateDeliveryStatus: async (assignmentId, status) => {
    set({ isLoading: true, error: null });
    try {
      const riderId = "rider-001";
      let assignment;
      if (status === "assigned") {
        assignment = await deliveryApi.riderAccept({ riderId, assignmentId });
      } else if (status === "picked") {
        assignment = await deliveryApi.riderPickUp({ riderId, assignmentId });
      } else if (status === "completed" || status === "delivered") {
        assignment = await deliveryApi.riderDeliver({ riderId, assignmentId });
      } else {
        throw new Error(`不支持的状态: ${status}`);
      }
      set((state) => ({
        deliveryAssignments: state.deliveryAssignments.map((d) =>
          d.id === assignmentId ? assignment : d
        ),
        isLoading: false,
      }));
      return true;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "更新配送状态失败",
        isLoading: false,
      });
      return false;
    }
  },

  setError: (error) => {
    set({ error });
  },

  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  clearCurrentOrder: () => {
    set({ currentOrder: null });
  },
}));
