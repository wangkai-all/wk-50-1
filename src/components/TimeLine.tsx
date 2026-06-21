import {
  CreditCard,
  UserCheck,
  Scissors,
  Award,
  Bike,
  Package,
  MapPin,
  CheckCircle2,
  Circle,
} from "lucide-react";
import type { Order } from "../../shared/types";
import { cn } from "@/lib/utils";

interface TimelineEvent {
  status: string;
  time: string;
  description: string;
  icon: typeof CreditCard;
}

interface TimeLineProps {
  order: Order;
  className?: string;
}

export function getOrderTimeline(order: Order): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  if (order.createdAt) {
    events.push({
      status: "订单创建",
      time: order.createdAt,
      description: "订单已创建成功",
      icon: CreditCard,
    });
  }

  const statusOrder = [
    { key: "paid", label: "支付成功", desc: "订单已支付，等待花艺师接单", icon: CreditCard },
    { key: "pending_florist", label: "等待接单", desc: "订单已派发，等待花艺师接单", icon: Circle },
    { key: "florist_accepted", label: "花艺师接单", desc: `${order.floristName || "花艺师"}已接单，开始准备花材`, icon: UserCheck },
    { key: "making", label: "制作中", desc: "花艺师正在精心制作您的花束", icon: Scissors },
    { key: "completed_making", label: "制作完成", desc: "花束制作完成，等待骑手取货", icon: Award },
    { key: "pending_rider", label: "等待骑手", desc: "已通知骑手，等待接单", icon: Circle },
    { key: "rider_accepted", label: "骑手接单", desc: `${order.riderName || "骑手"}已接单，正在前往取货`, icon: Bike },
    { key: "picked_up", label: "已取货", desc: "骑手已取货，正在送往您的地址", icon: Package },
    { key: "delivering", label: "配送中", desc: "骑手正在配送，请保持电话畅通", icon: Bike },
    { key: "delivered", label: "已送达", desc: "商品已送达，请查收您的花束", icon: MapPin },
    { key: "completed", label: "订单完成", desc: "感谢您的购买，期待再次光临", icon: CheckCircle2 },
  ] as const;

  const currentStatusIndex = statusOrder.findIndex((s) => s.key === order.status);

  statusOrder.slice(0, currentStatusIndex + 1).forEach((s, idx) => {
    const trackingEvent = order.trackingEvents?.[idx];
    events.push({
      status: s.label,
      time: trackingEvent?.time || "",
      description: trackingEvent?.description || s.desc,
      icon: s.icon,
    });
  });

  return events;
}

function formatTime(time: string): string {
  if (!time) return "";
  try {
    const date = new Date(time);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${month}月${day}日 ${hours}:${minutes}`;
  } catch {
    return time;
  }
}

export default function TimeLine({ order, className }: TimeLineProps) {
  const events = getOrderTimeline(order);

  return (
    <div className={cn("card p-6", className)}>
      <h3 className="text-lg font-serif font-semibold text-gray-800 mb-6 flex items-center gap-2">
        <span className="w-1 h-5 bg-gradient-to-b from-rose-400 to-rose-600 rounded-full" />
        订单状态追踪
      </h3>

      <div className="relative">
        <div className="absolute left-5 top-2 bottom-2 w-0.5 bg-gradient-to-b from-rose-200 via-leaf-200 to-gold-200" />

        <div className="space-y-6">
          {events.map((event, index) => {
            const Icon = event.icon;
            const isLast = index === events.length - 1;
            const isFirst = index === 0;

            return (
              <div key={index} className="relative flex gap-4 animate-slide-up stagger-1" style={{ animationDelay: `${index * 0.1}s` }}>
                <div
                  className={cn(
                    "relative z-10 w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all",
                    isLast
                      ? "bg-gradient-to-br from-rose-400 to-rose-600 shadow-card scale-110"
                      : "bg-gradient-to-br from-leaf-400 to-leaf-600 shadow-soft"
                  )}
                >
                  <Icon className={cn("w-5 h-5 text-white", isLast && "animate-pulse")} />
                </div>

                <div className="flex-1 min-w-0 pb-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4
                      className={cn(
                        "font-semibold text-base",
                        isLast ? "text-rose-600" : "text-gray-800"
                      )}
                    >
                      {event.status}
                    </h4>
                    {isLast && (
                      <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full text-xs font-medium">
                        当前状态
                      </span>
                    )}
                    {isFirst && !isLast && (
                      <span className="px-2 py-0.5 bg-cream-100 text-gray-500 rounded-full text-xs font-medium">
                        起点
                      </span>
                    )}
                  </div>

                  {event.time && (
                    <p className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                      {formatTime(event.time)}
                    </p>
                  )}

                  <p className="text-sm text-gray-500 leading-relaxed">
                    {event.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
