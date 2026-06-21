import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product, GreetingCard, CartItem } from "../../shared/types";

interface CartState {
  items: CartItem[];
  selectedSlotId: string | null;
  userName: string;
  userPhone: string;
  userAddress: string;
  isLoading: boolean;
  error: string | null;
  addItem: (
    product: Product,
    quantity?: number,
    greetingCard?: GreetingCard,
    isAnonymous?: boolean,
    message?: string
  ) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateItemOptions: (
    productId: string,
    options: {
      greetingCard?: GreetingCard;
      isAnonymous?: boolean;
      message?: string;
    }
  ) => void;
  setSelectedSlot: (slotId: string | null) => void;
  setUserInfo: (info: {
    userName: string;
    userPhone: string;
    userAddress: string;
  }) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getSubtotal: () => number;
  getTotal: () => number;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      selectedSlotId: null,
      userName: "",
      userPhone: "",
      userAddress: "",
      isLoading: false,
      error: null,

      addItem: (product, quantity = 1, greetingCard, isAnonymous = false, message) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.productId === product.id
          );

          if (existingIndex >= 0) {
            const updatedItems = [...state.items];
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              quantity: updatedItems[existingIndex].quantity + quantity,
            };
            return { items: updatedItems };
          }

          const newItem: CartItem = {
            productId: product.id,
            product,
            quantity,
            greetingCard,
            isAnonymous,
            message,
          };

          return { items: [...state.items, newItem] };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          ),
        }));
      },

      updateItemOptions: (productId, options) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, ...options } : item
          ),
        }));
      },

      setSelectedSlot: (slotId) => {
        set({ selectedSlotId: slotId });
      },

      setUserInfo: (info) => {
        set(info);
      },

      clearCart: () => {
        set({
          items: [],
          selectedSlotId: null,
          error: null,
        });
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        );
      },

      getTotal: () => {
        return get().getSubtotal();
      },

      setError: (error) => {
        set({ error });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },
    }),
    {
      name: "cart-storage",
      partialize: (state) => ({
        items: state.items,
        selectedSlotId: state.selectedSlotId,
        userName: state.userName,
        userPhone: state.userPhone,
        userAddress: state.userAddress,
      }),
    }
  )
);
