import {
  Clock,
  CreditCard,
  UserCheck,
  Scissors,
  CheckCircle2,
  Truck,
  Package,
  Bike,
  MapPin,
  Award,
  RotateCcw,
  XCircle,
  AlertTriangle,
  ThumbsUp,
  RefreshCcw,
} from "lucide-react";
import type {
  OrderStatus,
  SubstitutionStatus,
  DeliveryAssignmentStatus,
} from "../../shared/types";
import { cn } from "@/lib/utils";

export type StatusType = "order" | "delivery" | "substitution" | "custom";

interface StatusBadgeProps {
  status: OrderStatus | DeliveryAssignmentStatus | SubstitutionStatus | string;
  type?: StatusType;
  showIcon?: boolean;
  size?: "sm" | "md";
  className?: string;
}

type BadgeConfig = {
  label: string;
  bg: string;
  text: string;
  icon: typeof Clock;
  dot: string;
};

const orderStatusMap: Record<OrderStatus, BadgeConfig> = {
  pending_payment: {
    label: "待支付",
    bg: "bg-amber-50",
    text: "text-amber-700",
    icon: CreditCard,
    dot: "bg-amber-500",
  },
  paid: {
    label: "已支付",
    bg: "bg-blue-50",
    text: "text-blue-700",
    icon: CheckCircle2,
    dot: "bg-blue-500",
  },
  pending_florist: {
    label: "待接单",
    bg: "bg-purple-50",
    text: "text-purple-700",
    icon: Clock,
    dot: "bg-purple-500",
  },
  florist_accepted: {
    label: "花艺师已接单",
    bg: "bg-purple-100",
    text: "text-purple-700",
    icon: UserCheck,
    dot: "bg-purple-500",
  },
  making: {
    label: "制作中",
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    icon: Scissors,
    dot: "bg-indigo-500",
  },
  completed_making: {
    label: "制作完成",
    bg: "bg-indigo-100",
    text: "text-indigo-700",
    icon: Award,
    dot: "bg-indigo-500",
  },
  pending_rider: {
    label: "待骑手",
    bg: "bg-cyan-50",
    text: "text-cyan-700",
    icon: Truck,
    dot: "bg-cyan-500",
  },
  rider_accepted: {
    label: "骑手已接单",
    bg: "bg-cyan-100",
    text: "text-cyan-700",
    icon: Bike,
    dot: "bg-cyan-500",
  },
  picked_up: {
    label: "已取货",
    bg: "bg-teal-100",
    text: "text-teal-700",
    icon: Package,
    dot: "bg-teal-500",
  },
  delivering: {
    label: "配送中",
    bg: "bg-rose-50",
    text: "text-rose-700",
    icon: Bike,
    dot: "bg-rose-500",
  },
  delivered: {
    label: "已送达",
    bg: "bg-leaf-50",
    text: "text-leaf-700",
    icon: MapPin,
    dot: "bg-leaf-500",
  },
  completed: {
    label: "已完成",
    bg: "bg-leaf-100",
    text: "text-leaf-700",
    icon: CheckCircle2,
    dot: "bg-leaf-500",
  },
  refunding: {
    label: "退款中",
    bg: "bg-orange-50",
    text: "text-orange-700",
    icon: RotateCcw,
    dot: "bg-orange-500",
  },
  refunded: {
    label: "已退款",
    bg: "bg-gray-100",
    text: "text-gray-600",
    icon: RefreshCcw,
    dot: "bg-gray-500",
  },
  cancelled: {
    label: "已取消",
    bg: "bg-red-50",
    text: "text-red-600",
    icon: XCircle,
    dot: "bg-red-500",
  },
};

const deliveryStatusMap: Record<DeliveryAssignmentStatus, BadgeConfig> = {
  pending: {
    label: "待分配",
    bg: "bg-amber-50",
    text: "text-amber-700",
    icon: Clock,
    dot: "bg-amber-500",
  },
  assigned: {
    label: "已分配",
    bg: "bg-blue-50",
    text: "text-blue-700",
    icon: UserCheck,
    dot: "bg-blue-500",
  },
  picked: {
    label: "已取货",
    bg: "bg-cyan-50",
    text: "text-cyan-700",
    icon: Package,
    dot: "bg-cyan-500",
  },
  delivering: {
    label: "配送中",
    bg: "bg-rose-50",
    text: "text-rose-700",
    icon: Bike,
    dot: "bg-rose-500",
  },
  completed: {
    label: "已完成",
    bg: "bg-leaf-50",
    text: "text-leaf-700",
    icon: CheckCircle2,
    dot: "bg-leaf-500",
  },
};

const substitutionStatusMap: Record<SubstitutionStatus, BadgeConfig> = {
  pending_user: {
    label: "待用户确认",
    bg: "bg-amber-50",
    text: "text-amber-700",
    icon: AlertTriangle,
    dot: "bg-amber-500",
  },
  user_confirmed: {
    label: "用户已确认",
    bg: "bg-leaf-50",
    text: "text-leaf-700",
    icon: ThumbsUp,
    dot: "bg-leaf-500",
  },
  auto_confirmed: {
    label: "系统自动确认",
    bg: "bg-blue-50",
    text: "text-blue-700",
    icon: CheckCircle2,
    dot: "bg-blue-500",
  },
  rejected: {
    label: "已拒绝",
    bg: "bg-red-50",
    text: "text-red-600",
    icon: XCircle,
    dot: "bg-red-500",
  },
};

export default function StatusBadge({
  status,
  type = "order",
  showIcon = true,
  size = "md",
  className,
}: StatusBadgeProps) {
  let config: BadgeConfig;

  if (type === "order") {
    config =
      orderStatusMap[status as OrderStatus] || {
        label: status,
        bg: "bg-gray-100",
        text: "text-gray-600",
        icon: Clock,
        dot: "bg-gray-500",
      };
  } else if (type === "delivery") {
    config =
      deliveryStatusMap[status as DeliveryAssignmentStatus] || {
        label: status,
        bg: "bg-gray-100",
        text: "text-gray-600",
        icon: Clock,
        dot: "bg-gray-500",
      };
  } else if (type === "substitution") {
    config =
      substitutionStatusMap[status as SubstitutionStatus] || {
        label: status,
        bg: "bg-gray-100",
        text: "text-gray-600",
        icon: Clock,
        dot: "bg-gray-500",
      };
  } else {
    config = {
      label: status,
      bg: "bg-gray-100",
      text: "text-gray-600",
      icon: Clock,
      dot: "bg-gray-500",
    };
  }

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium transition-all",
        config.bg,
        config.text,
        size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3.5 py-1.5 text-xs",
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", config.dot)} />
      {showIcon && <Icon className={cn(size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5")} />}
      {config.label}
    </span>
  );
}
