import { apiClient } from "./client";
import type {
  Product,
  FlowerSKU,
  DeliverySlot,
  Order,
  OrderItem,
  GreetingCard,
  SubstitutionRecord,
  DeliveryAssignment,
  Florist,
  Rider,
  SubscriptionPlan,
  DashboardStats,
  ProductType,
  Season,
  OrderStatus,
  SubstitutionStatus,
} from "../../shared/types";

export interface ProductsQuery {
  type?: ProductType;
  season?: Season;
  keyword?: string;
  page?: number;
  pageSize?: number;
}

export interface CreateOrderRequest {
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  deliverySlotId: string;
  userName: string;
  userPhone: string;
  userAddress: string;
  greetingCard?: GreetingCard;
  isAnonymous: boolean;
  message?: string;
}

export interface ReserveInventoryRequest {
  items: { productId: string; quantity: number }[];
  reservationKey: string;
}

export interface NotifySubstitutionRequest {
  orderId: string;
}

export interface ConfirmSubstitutionRequest {
  recordId: string;
  accepted: boolean;
}

export interface AssignDeliveryRequest {
  orderId: string;
}

export interface UpdateDeliveryStatusRequest {
  riderId: string;
  assignmentId: string;
  photoUrl?: string;
}

export interface UpdateFulfillmentStatusRequest {
  orderId: string;
  status: OrderStatus;
}

export interface AcceptOrderRequest {
  floristId: string;
  orderId: string;
}

export interface SandboxPayRequest {
  orderId: string;
  amount: number;
  paymentMethod: "alipay" | "wechat" | "card";
}

export interface SandboxRefundRequest {
  orderId: string;
  reason: string;
}

export interface CreateSubscriptionRequest {
  userId: string;
  planId: string;
  userName: string;
  userPhone: string;
  userAddress: string;
  startDate: string;
  deliverySlotId: string;
}

export const productsApi = {
  list: (query?: ProductsQuery) => {
    const params = new URLSearchParams();
    if (query?.type) params.set("type", query.type);
    if (query?.season) params.set("season", query.season);
    if (query?.keyword) params.set("keyword", query.keyword);
    if (query?.page !== undefined) params.set("page", String(query.page));
    if (query?.pageSize !== undefined)
      params.set("pageSize", String(query.pageSize));
    const queryStr = params.toString();
    return apiClient.get<{ items: Product[]; total: number }>(
      `/products${queryStr ? `?${queryStr}` : ""}`
    );
  },

  detail: (productId: string) =>
    apiClient.get<Product>(`/products/${productId}`),
};

export const skusApi = {
  list: () => apiClient.get<FlowerSKU[]>("/skus"),

  detail: (skuId: string) => apiClient.get<FlowerSKU>(`/skus/${skuId}`),
};

export const deliverySlotsApi = {
  list: (date?: string) => {
    const params = new URLSearchParams();
    if (date) params.set("date", date);
    const queryStr = params.toString();
    return apiClient.get<DeliverySlot[]>(
      `/delivery/slots${queryStr ? `?${queryStr}` : ""}`
    );
  },
};

export const inventoryApi = {
  reserve: (data: ReserveInventoryRequest) =>
    apiClient.post<{ reservationKey: string; expiresAt: string }>(
      "/inventory/reserve",
      data
    ),

  confirm: (reservationKey: string) =>
    apiClient.post<{ success: boolean }>(`/inventory/confirm/${reservationKey}`),

  release: (reservationKey: string) =>
    apiClient.post<{ success: boolean }>(`/inventory/release/${reservationKey}`),
};

export const ordersApi = {
  create: (data: CreateOrderRequest) =>
    apiClient.post<Order>("/orders", data),

  list: (status?: OrderStatus) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    const queryStr = params.toString();
    return apiClient.get<Order[]>(
      `/orders${queryStr ? `?${queryStr}` : ""}`
    );
  },

  detail: (orderId: string) => apiClient.get<Order>(`/orders/${orderId}`),

  refund: (orderId: string, reason: string) =>
    apiClient.post<Order>(`/orders/${orderId}/refund`, { reason }),

  updateStatus: (orderId: string, status: OrderStatus, description?: string) =>
    apiClient.patch<Order>(`/orders/${orderId}/status`, {
      status,
      description,
    }),
};

export const paymentApi = {
  sandboxPay: (data: SandboxPayRequest) =>
    apiClient.post<{ success: boolean; transactionId: string; paidAt: string }>(
      "/payment/sandbox/pay",
      data
    ),

  sandboxRefund: (data: SandboxRefundRequest) =>
    apiClient.post<{ success: boolean; refundId: string; refundedAt: string }>(
      "/payment/sandbox/refund",
      data
    ),
};

export const fulfillmentApi = {
  pendingOrders: () =>
    apiClient.get<Order[]>("/fulfillment/pending"),

  acceptOrder: (data: AcceptOrderRequest) =>
    apiClient.post<Order>("/fulfillment/accept", data),

  updateStatus: (data: UpdateFulfillmentStatusRequest) =>
    apiClient.post<Order>("/fulfillment/status", data),

  floristList: () => apiClient.get<Florist[]>("/fulfillment/florists"),

  riderList: () => apiClient.get<Rider[]>("/fulfillment/riders"),

  dashboardStats: () => apiClient.get<DashboardStats>("/fulfillment/stats"),
};

export const substitutionApi = {
  check: (orderId: string) =>
    apiClient.get<{
      needsSubstitution: boolean;
      unavailableSkus: { skuId: string; skuName: string; quantity: number }[];
      suggestedSubstitutes?: { skuId: string; skuName: string; quantity: number }[];
    }>(`/substitution/check?orderId=${orderId}`),

  notify: (data: NotifySubstitutionRequest) =>
    apiClient.post<SubstitutionRecord>("/substitution/notify", data),

  confirm: (data: ConfirmSubstitutionRequest) =>
    apiClient.post<SubstitutionRecord>("/substitution/confirm", data),

  list: () =>
    apiClient.get<SubstitutionRecord[]>("/substitution/list"),

  detail: (substitutionId: string) =>
    apiClient.get<SubstitutionRecord>(`/substitution/${substitutionId}`),
};

export const deliveryApi = {
  pendingAssignments: () =>
    apiClient.get<DeliveryAssignment[]>("/delivery/assignments"),

  assign: (data: AssignDeliveryRequest) =>
    apiClient.post<DeliveryAssignment>("/delivery/assign", data),

  list: () => apiClient.get<DeliveryAssignment[]>("/delivery"),

  riderAccept: (data: UpdateDeliveryStatusRequest) =>
    apiClient.post<DeliveryAssignment>("/delivery/rider/accept", data),

  riderPickUp: (data: UpdateDeliveryStatusRequest) =>
    apiClient.post<DeliveryAssignment>("/delivery/picked", data),

  riderDeliver: (data: UpdateDeliveryStatusRequest) =>
    apiClient.post<DeliveryAssignment>("/delivery/delivered", data),
};

export const subscriptionsApi = {
  plans: () => apiClient.get<SubscriptionPlan[]>("/subscription/plans"),

  planDetail: (planId: string) =>
    apiClient.get<SubscriptionPlan>(`/subscription/plans/${planId}`),

  create: (data: CreateSubscriptionRequest) =>
    apiClient.post<{ id: string; planId: string; status: string }>(
      "/subscription/subscribe",
      data
    ),

  list: (userId: string) =>
    apiClient.get<{ id: string; planId: string; status: string; nextDelivery?: string }[]>(
      `/subscription/list?userId=${userId}`
    ),

  cancel: (subscriptionId: string) =>
    apiClient.post<{ success: boolean }>(`/subscription/${subscriptionId}/cancel`),
};
