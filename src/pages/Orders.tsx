import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  List,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useCartStore } from "@/store/cartStore";
import { useOrderStore } from "@/store/orderStore";
import { cn } from "@/lib/utils";
import type { Order, OrderStatus } from "../../shared/types";

type TabKey = "all" | "pending" | "processing" | "completed" | "cancelled";

const orderTabs: {
  key: TabKey;
  label: string;
  icon: typeof List;
  statuses?: OrderStatus[];
}[] = [
  { key: "all", label: "全部订单", icon: List },
  {
    key: "pending",
    label: "待付款",
    icon: Clock,
    statuses: ["pending_payment"],
  },
  {
    key: "processing",
    label: "进行中",
    icon: Package,
    statuses: [
      "paid",
      "pending_florist",
      "florist_accepted",
      "making",
      "completed_making",
      "pending_rider",
      "rider_accepted",
      "picked_up",
      "delivering",
      "delivered",
    ],
  },
  {
    key: "completed",
    label: "已完成",
    icon: CheckCircle2,
    statuses: ["completed", "refunded"],
  },
  {
    key: "cancelled",
    label: "已取消",
    icon: XCircle,
    statuses: ["cancelled", "refunding"],
  },
];

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${month}月${day}日 ${hours}:${minutes}`;
  } catch {
    return dateStr;
  }
}

export default function Orders() {
  const navigate = useNavigate();
  const { getItemCount } = useCartStore();
  const { orders, fetchOrders, isLoading } = useOrderStore();
  const [activeTab, setActiveTab] = useState<TabKey>("all");

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const mockOrders: Order[] = [
    {
      id: "order-mock-001",
      userId: "user-1",
      userName: "张三",
      userPhone: "13800138000",
      userAddress: "上海市静安区南京西路1788号",
      items: [
        {
          productId: "prod-001",
          productName: "浪漫红玫瑰",
          productImage:
            "https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400",
          quantity: 1,
          price: 399,
        },
      ],
      totalAmount: 399,
      status: "delivering",
      deliverySlotId: "slot-003",
      isAnonymous: false,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      trackingEvents: [
        {
          status: "paid",
          time: new Date(Date.now() - 3600000).toISOString(),
          description: "订单已支付",
        },
      ],
    },
    {
      id: "order-mock-002",
      userId: "user-1",
      userName: "张三",
      userPhone: "13800138000",
      userAddress: "上海市静安区南京西路1788号",
      items: [
        {
          productId: "prod-004",
          productName: "纯白之约",
          productImage:
            "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=400",
          quantity: 1,
          price: 599,
        },
        {
          productId: "prod-008",
          productName: "永生花音乐盒",
          productImage:
            "https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400",
          quantity: 1,
          price: 699,
        },
      ],
      totalAmount: 1298,
      status: "completed",
      deliverySlotId: "slot-006",
      greetingCard: {
        style: "classic",
        content: "愿我们的爱情如这束花般永恒绽放",
      },
      isAnonymous: false,
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: "order-mock-003",
      userId: "user-1",
      userName: "张三",
      userPhone: "13800138000",
      userAddress: "上海市静安区南京西路1788号",
      items: [
        {
          productId: "prod-003",
          productName: "阳光向日葵",
          productImage:
            "https://images.unsplash.com/photo-1597857008143-134d07c8e535?w=400",
          quantity: 2,
          price: 199,
        },
      ],
      totalAmount: 398,
      status: "pending_payment",
      deliverySlotId: "slot-008",
      isAnonymous: true,
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
  ];

  const displayOrders = orders.length > 0 ? orders : mockOrders;

  const filteredOrders =
    activeTab === "all"
      ? displayOrders
      : displayOrders.filter((order) =>
          orderTabs
            .find((t) => t.key === activeTab)
            ?.statuses?.includes(order.status)
        );

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Navbar cartItemCount={getItemCount()} />

      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-800 mb-8 flex items-center gap-3">
          <Package className="w-8 h-8 text-rose-500" />
          我的订单
        </h1>

        <div className="card p-2 md:p-3 mb-6 animate-fade-in">
          <div className="flex flex-wrap gap-1 md:gap-2">
            {orderTabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.key;
              const count =
                tab.key === "all"
                  ? displayOrders.length
                  : displayOrders.filter((o) => tab.statuses?.includes(o.status))
                      .length;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-300 text-sm md:text-base",
                    isActive
                      ? "bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-soft"
                      : "text-gray-600 hover:bg-rose-50 hover:text-rose-600"
                  )}
                >
                  <TabIcon className="w-4 h-4" />
                  {tab.label}
                  {count > 0 && (
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-xs",
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-cream-200 text-gray-600"
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="py-20">
            <LoadingSpinner size="lg" label="加载订单..." />
          </div>
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            type="orders"
            actionLabel="去购物"
            onAction={() => navigate("/")}
          />
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order, index) => (
              <div
                key={order.id}
                style={{ animationDelay: `${index * 0.1}s` }}
                className="card overflow-hidden animate-slide-up cursor-pointer hover:shadow-hover transition-all duration-300"
                onClick={() => navigate(`/orders/${order.id}`)}
              >
                <div className="p-4 md:p-5 border-b border-cream-100 flex flex-wrap items-center justify-between gap-3 bg-cream-50/50">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-sm text-gray-500">
                      订单号：{order.id}
                    </span>
                    <span className="text-sm text-gray-400">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <StatusBadge status={order.status} type="order" />
                </div>

                <div className="p-4 md:p-5">
                  <div className="flex gap-4 mb-4">
                    {order.items.slice(0, 3).map((item) => (
                      <div
                        key={item.productId}
                        className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden bg-cream-100 flex-shrink-0"
                      >
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-cream-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm text-gray-500 font-medium">
                          +{order.items.length - 3}
                        </span>
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-800 line-clamp-1 mb-1">
                        {order.items.map((i) => i.productName).join("、")}
                      </h3>
                      <p className="text-sm text-gray-500">
                        共 {order.items.reduce((sum, i) => sum + i.quantity, 0)} 件商品
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-cream-100">
                    <div className="text-sm text-gray-500">
                      {order.greetingCard && (
                        <span className="inline-flex items-center gap-1 mr-3">
                          🎴 含贺卡
                        </span>
                      )}
                      {order.isAnonymous && (
                        <span className="inline-flex items-center gap-1">
                          🎭 匿名送花
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-sm text-gray-500">实付</span>
                        <span className="text-xl font-bold text-rose-600 ml-2">
                          ¥{order.totalAmount}
                        </span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
