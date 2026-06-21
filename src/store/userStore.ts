import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  subscriptionsApi,
  CreateSubscriptionRequest,
} from "../api/endpoints";
import type {
  SubscriptionPlan,
} from "../../shared/types";

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  address: string;
}

export interface Subscription {
  id: string;
  planId: string;
  plan?: SubscriptionPlan;
  status: "active" | "paused" | "cancelled";
  startDate: string;
  nextDelivery?: string;
  deliverySlotId: string;
}

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  subscriptions: Subscription[];
  subscriptionPlans: SubscriptionPlan[];
  isLoading: boolean;
  error: string | null;

  login: (phone: string, code?: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;

  fetchSubscriptionPlans: () => Promise<void>;
  fetchSubscriptions: () => Promise<void>;
  createSubscription: (data: CreateSubscriptionRequest) => Promise<Subscription | null>;
  cancelSubscription: (subscriptionId: string) => Promise<boolean>;

  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      token: null,
      subscriptions: [],
      subscriptionPlans: [],
      isLoading: false,
      error: null,

      login: async (phone, code = "123456") => {
        set({ isLoading: true, error: null });
        try {
          const mockToken = `mock_token_${Date.now()}`;
          const mockUser: User = {
            id: `user_${Date.now()}`,
            name: `用户${phone.slice(-4)}`,
            phone,
            address: "",
          };

          if (typeof window !== "undefined") {
            localStorage.setItem("auth_token", mockToken);
          }

          set({
            user: mockUser,
            token: mockToken,
            isAuthenticated: true,
            isLoading: false,
          });
          return true;
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "登录失败",
            isLoading: false,
          });
          return false;
        }
      },

      logout: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("auth_token");
        }
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          subscriptions: [],
          error: null,
        });
      },

      updateProfile: (data) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : state.user,
        }));
      },

      fetchSubscriptionPlans: async () => {
        set({ isLoading: true, error: null });
        try {
          const plans = await subscriptionsApi.plans();
          set({ subscriptionPlans: plans, isLoading: false });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "获取订阅计划失败",
            isLoading: false,
          });
        }
      },

      fetchSubscriptions: async () => {
        set({ isLoading: true, error: null });
        try {
          const userId = get().user?.id || "";
          const subs = await subscriptionsApi.list(userId);
          set({ subscriptions: subs as Subscription[], isLoading: false });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "获取订阅列表失败",
            isLoading: false,
          });
        }
      },

      createSubscription: async (data) => {
        set({ isLoading: true, error: null });
        try {
          const result = await subscriptionsApi.create(data);
          const subscription: Subscription = {
            id: result.id,
            planId: result.planId,
            status: "active",
            startDate: new Date().toISOString().split("T")[0],
            deliverySlotId: data.deliverySlotId,
          };
          set((state) => ({
            subscriptions: [...state.subscriptions, subscription],
            isLoading: false,
          }));
          return subscription;
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "创建订阅失败",
            isLoading: false,
          });
          return null;
        }
      },

      cancelSubscription: async (subscriptionId) => {
        set({ isLoading: true, error: null });
        try {
          await subscriptionsApi.cancel(subscriptionId);
          set((state) => ({
            subscriptions: state.subscriptions.map((s) =>
              s.id === subscriptionId ? { ...s, status: "cancelled" } : s
            ),
            isLoading: false,
          }));
          return true;
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : "取消订阅失败",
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
    }),
    {
      name: "user-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
