import {
  ShoppingCart,
  Package,
  Flower2,
  Calendar,
  Search,
  FileX,
  Heart,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type EmptyStateType =
  | "cart"
  | "orders"
  | "products"
  | "subscriptions"
  | "search"
  | "favorites"
  | "custom";

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

const emptyStateConfig: Record<
  Exclude<EmptyStateType, "custom">,
  {
    icon: typeof ShoppingCart;
    title: string;
    description: string;
    iconBg: string;
    iconColor: string;
  }
> = {
  cart: {
    icon: ShoppingCart,
    title: "购物车是空的",
    description: "快去挑选心仪的花束，让生活充满芬芳与美好吧~",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-500",
  },
  orders: {
    icon: Package,
    title: "暂无订单",
    description: "您还没有任何订单，去挑选一束美丽的鲜花吧！",
    iconBg: "bg-leaf-50",
    iconColor: "text-leaf-500",
  },
  products: {
    icon: Flower2,
    title: "暂无商品",
    description: "这个分类还没有上架商品，看看其他分类吧~",
    iconBg: "bg-pink-50",
    iconColor: "text-pink-500",
  },
  subscriptions: {
    icon: Calendar,
    title: "暂无订阅",
    description: "开启鲜花订阅，每周为您送上新鲜花束，享受专属优惠。",
    iconBg: "bg-purple-50",
    iconColor: "text-purple-500",
  },
  search: {
    icon: Search,
    title: "没有找到相关商品",
    description: "换个关键词试试吧，或者看看我们推荐的热门商品。",
    iconBg: "bg-blue-50",
    iconColor: "text-blue-500",
  },
  favorites: {
    icon: Heart,
    title: "还没有收藏",
    description: "浏览商品时点击收藏，就能在这里找到它们了~",
    iconBg: "bg-rose-50",
    iconColor: "text-rose-500",
  },
};

export default function EmptyState({
  type = "custom",
  title,
  description,
  icon,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className,
}: EmptyStateProps) {
  const config =
    type !== "custom"
      ? emptyStateConfig[type]
      : {
          icon: FileX,
          title: title || "暂无内容",
          description: description || "这里还没有任何内容",
          iconBg: "bg-gray-50",
          iconColor: "text-gray-400",
        };

  const displayTitle = title || config.title;
  const displayDescription = description || config.description;
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 md:py-16 px-6 animate-fade-in",
        className
      )}
    >
      <div
        className={cn(
          "relative w-24 h-24 md:w-32 md:h-32 rounded-3xl flex items-center justify-center mb-6",
          config.iconBg
        )}
      >
        <div className="absolute inset-0 rounded-3xl animate-float opacity-30">
          {icon || (
            <Icon className={cn("w-full h-full p-6 md:p-8", config.iconColor)} />
          )}
        </div>
        {icon || (
          <Icon
            className={cn(
              "w-12 h-12 md:w-16 md:h-16 relative z-10",
              config.iconColor
            )}
          />
        )}
      </div>

      <h3 className="text-lg md:text-xl font-serif font-semibold text-gray-800 mb-2 text-center">
        {displayTitle}
      </h3>
      <p className="text-sm md:text-base text-gray-500 text-center max-w-sm mb-8 leading-relaxed">
        {displayDescription}
      </p>

      {(actionLabel || secondaryActionLabel) && (
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {actionLabel && (
            <button
              onClick={onAction}
              className="btn-primary text-sm px-8 py-2.5"
            >
              {actionLabel}
            </button>
          )}
          {secondaryActionLabel && (
            <button
              onClick={onSecondaryAction}
              className="btn-secondary text-sm px-8 py-2.5"
            >
              {secondaryActionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
