import type { SubscriptionPlan, Order, OrderItem } from "../../shared/types";
import { memoryStore } from "../store/memoryStore";

export interface UserSubscription {
  id: string;
  userId: string;
  planId: string;
  plan: SubscriptionPlan;
  status: "active" | "paused" | "cancelled" | "completed";
  startDate: string;
  endDate: string;
  remainingDeliveries: number;
  totalDeliveries: number;
  nextDeliveryDate?: string;
  orders: string[];
  createdAt: string;
}

export interface CreateSubscriptionParams {
  userId: string;
  userName: string;
  userPhone: string;
  userAddress: string;
  planId: string;
}

const userSubscriptions = new Map<string, UserSubscription>();
let subscriptionCounter = 1000;

function generateSubId(): string {
  subscriptionCounter += 1;
  return `usersub-${String(subscriptionCounter).padStart(4, "0")}`;
}

function calculateDeliveries(plan: SubscriptionPlan): number {
  if (plan.frequency === "weekly") {
    return plan.durationWeeks;
  }
  return Math.floor(plan.durationWeeks / 2);
}

function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export const SubscriptionService = {
  getPlanList(): SubscriptionPlan[] {
    return memoryStore.getAllSubscriptionPlans();
  },

  getPlanDetail(id: string): SubscriptionPlan | undefined {
    return memoryStore.getSubscriptionPlanById(id);
  },

  createSubscription(params: CreateSubscriptionParams): UserSubscription | null {
    const { userId, planId } = params;

    const idempotencyKey = `subscription:create:${userId}:${planId}:${Date.now()}`;
    if (memoryStore.isIdempotent(idempotencyKey)) {
      const cached = memoryStore.getIdempotencyData(idempotencyKey) as UserSubscription | null;
      return cached;
    }

    const plan = memoryStore.getSubscriptionPlanById(planId);
    if (!plan) {
      memoryStore.setIdempotency(idempotencyKey, null);
      return null;
    }

    const totalDeliveries = calculateDeliveries(plan);
    const startDate = new Date().toISOString();
    const endDate = addDays(startDate, plan.durationWeeks * 7);
    const nextDeliveryDate = addDays(startDate, plan.frequency === "weekly" ? 7 : 14);

    const subscription: UserSubscription = {
      id: generateSubId(),
      userId,
      planId,
      plan,
      status: "active",
      startDate,
      endDate,
      remainingDeliveries: totalDeliveries,
      totalDeliveries,
      nextDeliveryDate,
      orders: [],
      createdAt: startDate,
    };

    userSubscriptions.set(subscription.id, subscription);

    const planProduct = memoryStore.getProductsByType("subscription").find((p) => {
      return p.price === plan.pricePerDelivery || p.tags.includes("订阅");
    });

    if (planProduct) {
      const orderItem: OrderItem = {
        productId: planProduct.id,
        productName: plan.name,
        productImage: plan.image,
        quantity: 1,
        price: plan.totalPrice,
      };

      const order = memoryStore.createOrder({
        userId,
        userName: params.userName,
        userPhone: params.userPhone,
        userAddress: params.userAddress,
        items: [orderItem],
        totalAmount: plan.totalPrice,
        status: "pending_payment",
        deliverySlotId: "slot-001",
        isAnonymous: false,
        message: `订阅订单: ${plan.name}`,
        trackingEvents: [
          {
            status: "pending_payment",
            time: new Date().toISOString(),
            description: "订阅订单已创建，等待支付",
          },
        ],
      });

      subscription.orders.push(order.id);
    }

    memoryStore.setIdempotency(idempotencyKey, subscription);
    return subscription;
  },

  getUserSubscriptions(userId: string): UserSubscription[] {
    return Array.from(userSubscriptions.values())
      .filter((s) => s.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getSubscriptionDetail(id: string): UserSubscription | undefined {
    return userSubscriptions.get(id);
  },

  getSubscriptionOrders(subscriptionId: string): Order[] {
    const subscription = userSubscriptions.get(subscriptionId);
    if (!subscription) return [];

    return subscription.orders
      .map((orderId) => memoryStore.getOrderById(orderId))
      .filter((o): o is Order => o !== undefined);
  },

  pauseSubscription(id: string): UserSubscription | undefined {
    const subscription = userSubscriptions.get(id);
    if (!subscription || subscription.status !== "active") return undefined;

    subscription.status = "paused";
    return subscription;
  },

  resumeSubscription(id: string): UserSubscription | undefined {
    const subscription = userSubscriptions.get(id);
    if (!subscription || subscription.status !== "paused") return undefined;

    subscription.status = "active";
    return subscription;
  },

  cancelSubscription(id: string): UserSubscription | undefined {
    const subscription = userSubscriptions.get(id);
    if (!subscription) return undefined;

    if (subscription.status === "completed" || subscription.status === "cancelled") {
      return subscription;
    }

    subscription.status = "cancelled";
    return subscription;
  },
};
