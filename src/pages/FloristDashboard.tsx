import { useState } from "react";
import {
  Clock,
  Scissors,
  CheckCircle2,
  Flower2,
  AlertTriangle,
  Play,
  Package,
  MapPin,
  Star,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  X,
  TrendingUp,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useOrderStore } from "@/store/orderStore";
import { cn } from "@/lib/utils";
import type { Order, OrderStatus, SubstitutionRecord } from "../../shared/types";

type FloristTab = "pending" | "making" | "completed";

const tabConfig: Record<FloristTab, { label: string; statuses: OrderStatus[]; icon: typeof Clock }> = {
  pending: {
    label: "待接单",
    statuses: ["pending_florist"],
    icon: Clock,
  },
  making: {
    label: "制作中",
    statuses: ["florist_accepted", "making"],
    icon: Scissors,
  },
  completed: {
    label: "已完成",
    statuses: ["completed_making", "pending_rider", "rider_accepted", "picked_up", "delivering", "delivered", "completed"],
    icon: CheckCircle2,
  },
};

const mockFlorist = {
  id: "florist-001",
  name: "林小艺",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
  storeName: "花语轩·旗舰店",
  rating: 4.9,
  completedOrders: 1256,
};

const mockPendingOrders: Order[] = [
  {
    id: "order-fl-001",
    userId: "user-1",
    userName: "张女士",
    userPhone: "13800138001",
    userAddress: "上海市静安区南京西路1788号",
    items: [
      {
        productId: "prod-001",
        productName: "浪漫红玫瑰",
        productImage: "https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400",
        quantity: 1,
        price: 399,
      },
    ],
    totalAmount: 399,
    status: "pending_florist",
    deliverySlotId: "slot-003",
    deliverySlot: {
      id: "slot-003",
      date: new Date().toISOString().split("T")[0],
      startTime: "14:00",
      endTime: "16:00",
      capacity: 20,
      booked: 8,
      isFestival: false,
      isLimited: false,
    },
    greetingCard: {
      style: "classic",
      content: "亲爱的，愿我们的爱情如这束玫瑰般永恒绽放",
      sender: "爱你的李先生",
    },
    isAnonymous: false,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: "order-fl-002",
    userId: "user-2",
    userName: "王先生",
    userPhone: "13800138002",
    userAddress: "上海市浦东新区陆家嘴环路1000号",
    items: [
      {
        productId: "prod-004",
        productName: "纯白之约",
        productImage: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=400",
        quantity: 1,
        price: 599,
      },
    ],
    totalAmount: 599,
    status: "pending_florist",
    deliverySlotId: "slot-004",
    deliverySlot: {
      id: "slot-004",
      date: new Date().toISOString().split("T")[0],
      startTime: "16:00",
      endTime: "18:00",
      capacity: 20,
      booked: 15,
      isFestival: false,
      isLimited: false,
    },
    message: "请包装精美一些，送给妈妈的生日礼物",
    isAnonymous: false,
    createdAt: new Date(Date.now() - 3000000).toISOString(),
  },
];

const mockMakingOrders: Order[] = [
  {
    id: "order-fl-003",
    userId: "user-3",
    userName: "刘小姐",
    userPhone: "13800138003",
    userAddress: "上海市徐汇区衡山路100号",
    items: [
      {
        productId: "prod-003",
        productName: "阳光向日葵",
        productImage: "https://images.unsplash.com/photo-1597857008143-134d07c8e535?w=400",
        quantity: 2,
        price: 199,
      },
    ],
    totalAmount: 398,
    status: "making",
    deliverySlotId: "slot-002",
    deliverySlot: {
      id: "slot-002",
      date: new Date().toISOString().split("T")[0],
      startTime: "11:00",
      endTime: "13:00",
      capacity: 20,
      booked: 18,
      isFestival: false,
      isLimited: false,
    },
    isAnonymous: true,
    createdAt: new Date(Date.now() - 5400000).toISOString(),
    substitution: {
      id: "sub-001",
      orderId: "order-fl-003",
      originalSkus: [{ skuId: "sku-005", skuName: "向日葵", quantity: 18 }],
      substituteSkus: [{ skuId: "sku-009", skuName: "郁金香", quantity: 18 }],
      status: "pending_user",
      notificationIdempotencyKey: "key-001",
      notifiedAt: new Date(Date.now() - 3600000).toISOString(),
      priceAdjustment: 0,
    },
  },
];

const mockCompletedOrders: Order[] = [
  {
    id: "order-fl-004",
    userId: "user-4",
    userName: "陈先生",
    userPhone: "13800138004",
    userAddress: "上海市黄浦区外滩中心",
    items: [
      {
        productId: "prod-002",
        productName: "初恋粉",
        productImage: "https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=400",
        quantity: 1,
        price: 299,
      },
    ],
    totalAmount: 299,
    status: "completed_making",
    deliverySlotId: "slot-001",
    deliverySlot: {
      id: "slot-001",
      date: new Date().toISOString().split("T")[0],
      startTime: "09:00",
      endTime: "11:00",
      capacity: 20,
      booked: 12,
      isFestival: false,
      isLimited: false,
    },
    isAnonymous: false,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

interface SubstitutionModalProps {
  substitution: SubstitutionRecord;
  onClose: () => void;
  onConfirm: (confirmed: boolean) => void;
}

function SubstitutionModal({ substitution, onClose, onConfirm }: SubstitutionModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="card w-full max-w-md animate-scale-in">
        <div className="p-5 border-b border-cream-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-gray-800">花材替代提醒</h3>
              <p className="text-xs text-gray-500">订单号：{substitution.orderId}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-cream-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-4 bg-rose-50 rounded-2xl">
            <p className="text-sm text-gray-500 mb-2">缺货花材</p>
            {substitution.originalSkus.map((sku) => (
              <div key={sku.skuId} className="flex items-center justify-between">
                <span className="font-medium text-gray-800">{sku.skuName}</span>
                <span className="text-rose-600 font-medium">× {sku.quantity}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center">
            <ChevronRight className="w-6 h-6 text-gray-300" />
          </div>

          <div className="p-4 bg-leaf-50 rounded-2xl">
            <p className="text-sm text-gray-500 mb-2">替代方案</p>
            {substitution.substituteSkus.map((sku) => (
              <div key={sku.skuId} className="flex items-center justify-between">
                <span className="font-medium text-gray-800">{sku.skuName}</span>
                <span className="text-leaf-600 font-medium">× {sku.quantity}</span>
              </div>
            ))}
          </div>

          {substitution.priceAdjustment !== 0 && (
            <div className="flex items-center justify-between p-3 bg-gold-50 rounded-xl">
              <span className="text-sm text-gray-600">价格调整</span>
              <span className={cn(
                "font-bold",
                substitution.priceAdjustment > 0 ? "text-rose-600" : "text-leaf-600"
              )}>
                {substitution.priceAdjustment > 0 ? "+" : ""}¥{substitution.priceAdjustment}
              </span>
            </div>
          )}

          <p className="text-xs text-gray-400 leading-relaxed">
            此替代方案已通知用户等待确认，如用户超时未响应将自动确认。
          </p>
        </div>

        <div className="p-5 border-t border-cream-100 flex gap-3">
          <button
            onClick={() => onConfirm(false)}
            className="flex-1 btn-secondary text-sm py-2.5"
          >
            拒绝替代
          </button>
          <button
            onClick={() => onConfirm(true)}
            className="flex-1 btn-primary text-sm py-2.5"
          >
            确认使用
          </button>
        </div>
      </div>
    </div>
  );
}

function OrderCard({
  order,
  onAccept,
  onStartMaking,
  onCompleteMaking,
  onShowSubstitution,
}: {
  order: Order;
  onAccept?: (orderId: string) => void;
  onStartMaking?: (orderId: string) => void;
  onCompleteMaking?: (orderId: string) => void;
  onShowSubstitution?: (sub: SubstitutionRecord) => void;
}) {
  return (
    <div className="card overflow-hidden animate-slide-up">
      <div className="p-4 border-b border-cream-100 flex flex-wrap items-center justify-between gap-3 bg-cream-50/50">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm text-gray-500">订单号：{order.id}</span>
          <span className="text-sm text-gray-400">
            {new Date(order.createdAt).toLocaleString("zh-CN", {
              month: "numeric",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
        <StatusBadge status={order.status} type="order" />
      </div>

      <div className="p-4 space-y-4">
        <div className="flex gap-4">
          {order.items.slice(0, 2).map((item) => (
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
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-gray-800 line-clamp-1 mb-1">
              {order.items.map((i) => i.productName).join("、")}
            </h3>
            <p className="text-sm text-gray-500">
              共 {order.items.reduce((sum, i) => sum + i.quantity, 0)} 件商品
            </p>
            <p className="text-lg font-bold text-rose-600 mt-1">¥{order.totalAmount}</p>
          </div>
        </div>

        {order.deliverySlot && (
          <div className="flex items-center gap-2 text-sm text-gray-600 p-3 bg-cream-50 rounded-xl">
            <Clock className="w-4 h-4 text-gold-500" />
            <span>配送时间：</span>
            <span className="font-medium">
              {order.deliverySlot.date} {order.deliverySlot.startTime}-{order.deliverySlot.endTime}
            </span>
          </div>
        )}

        <div className="flex items-start gap-2 text-sm">
          <MapPin className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
          <span className="text-gray-600 line-clamp-2">{order.userAddress}</span>
        </div>

        {order.greetingCard && (
          <div className="p-3 bg-gradient-to-br from-rose-50 to-gold-50 rounded-xl border border-rose-100">
            <p className="text-xs text-gold-600 mb-1">🎴 贺卡留言</p>
            <p className="text-sm text-gray-700 italic">"{order.greetingCard.content}"</p>
            {order.greetingCard.sender && (
              <p className="text-xs text-gray-500 mt-1 text-right">—— {order.greetingCard.sender}</p>
            )}
          </div>
        )}

        {order.message && (
          <div className="p-3 bg-leaf-50 rounded-xl">
            <p className="text-xs text-leaf-600 mb-1">📝 订单附言</p>
            <p className="text-sm text-gray-700">{order.message}</p>
          </div>
        )}

        {order.isAnonymous && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 rounded-full text-xs text-purple-600">
            🎭 匿名送花
          </div>
        )}

        {order.substitution && order.substitution.status === "pending_user" && (
          <button
            onClick={() => onShowSubstitution?.(order.substitution!)}
            className="w-full flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-200 hover:bg-amber-100 transition-colors"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-medium text-amber-700">花材替代方案待确认</span>
            </div>
            <ChevronRight className="w-4 h-4 text-amber-500" />
          </button>
        )}

        <div className="flex gap-3 pt-2">
          {order.status === "pending_florist" && (
            <button
              onClick={() => onAccept?.(order.id)}
              className="flex-1 btn-primary text-sm py-2.5 flex items-center justify-center gap-2"
            >
              <Package className="w-4 h-4" />
              接单制作
            </button>
          )}
          {order.status === "florist_accepted" && (
            <button
              onClick={() => onStartMaking?.(order.id)}
              className="flex-1 btn-primary text-sm py-2.5 flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              开始制作
            </button>
          )}
          {order.status === "making" && (
            <button
              onClick={() => onCompleteMaking?.(order.id)}
              className="flex-1 btn-primary text-sm py-2.5 flex items-center justify-center gap-2 bg-gradient-to-r from-leaf-400 to-leaf-500"
            >
              <CheckCircle2 className="w-4 h-4" />
              制作完成
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function FloristDashboard() {
  const [isOnline, setIsOnline] = useState(true);
  const [activeTab, setActiveTab] = useState<FloristTab>("pending");
  const [substitutionModal, setSubstitutionModal] = useState<SubstitutionRecord | null>(null);
  const { acceptOrder, updateOrderStatus, isLoading } = useOrderStore();

  const allOrders = [...mockPendingOrders, ...mockMakingOrders, ...mockCompletedOrders];

  const stats = {
    todayOrders: allOrders.length,
    making: mockMakingOrders.length,
    completed: mockCompletedOrders.length,
  };

  const getFilteredOrders = (): Order[] => {
    if (activeTab === "pending") return mockPendingOrders;
    if (activeTab === "making") return mockMakingOrders;
    return mockCompletedOrders;
  };

  const filteredOrders = getFilteredOrders();

  const handleAcceptOrder = async (orderId: string) => {
    await acceptOrder(orderId, mockFlorist.id);
  };

  const handleStartMaking = async (orderId: string) => {
    await updateOrderStatus(orderId, "making", "花艺师开始制作");
  };

  const handleCompleteMaking = async (orderId: string) => {
    await updateOrderStatus(orderId, "completed_making", "花艺师制作完成");
  };

  const handleSubstitutionConfirm = async (_confirmed: boolean) => {
    setSubstitutionModal(null);
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <div className="bg-gradient-to-br from-rose-400 via-rose-500 to-rose-600 pb-16">
        <div className="container mx-auto px-4 pt-6">
          <div className="flex items-center justify-between text-white">
            <div>
              <h1 className="text-2xl font-serif font-bold mb-1">花艺工作台</h1>
              <p className="text-rose-100 text-sm">用心创作每一束花</p>
            </div>
            <button
              onClick={() => setIsOnline(!isOnline)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
            >
              {isOnline ? (
                <ToggleRight className="w-6 h-6 text-white" />
              ) : (
                <ToggleLeft className="w-6 h-6 text-rose-200" />
              )}
              <span className="text-sm font-medium">{isOnline ? "在线" : "离线"}</span>
            </button>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="relative">
              <img
                src={mockFlorist.avatar}
                alt={mockFlorist.name}
                className="w-16 h-16 rounded-full border-4 border-white/30 object-cover"
              />
              {isOnline && (
                <span className="absolute bottom-0 right-0 w-5 h-5 bg-leaf-500 rounded-full border-3 border-white" />
              )}
            </div>
            <div className="text-white">
              <h2 className="text-xl font-bold">{mockFlorist.name}</h2>
              <p className="text-rose-100 text-sm">{mockFlorist.storeName}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="flex items-center gap-1 text-sm">
                  <Star className="w-3.5 h-3.5 text-gold-300 fill-gold-300" />
                  {mockFlorist.rating}
                </span>
                <span className="flex items-center gap-1 text-sm text-rose-100">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {mockFlorist.completedOrders}单
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-10">
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          <div className="card p-4 animate-slide-up stagger-1">
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center">
                <Flower2 className="w-5 h-5 text-rose-500" />
              </div>
              <TrendingUp className="w-4 h-4 text-leaf-500" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.todayOrders}</p>
            <p className="text-xs text-gray-500 mt-0.5">今日接单</p>
          </div>

          <div className="card p-4 animate-slide-up stagger-2">
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
                <Scissors className="w-5 h-5 text-indigo-500" />
              </div>
              {stats.making > 0 && (
                <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 text-xs rounded-full">
                  {stats.making}
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.making}</p>
            <p className="text-xs text-gray-500 mt-0.5">制作中</p>
          </div>

          <div className="card p-4 animate-slide-up stagger-3">
            <div className="flex items-center justify-between mb-2">
              <div className="w-9 h-9 rounded-xl bg-leaf-50 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-leaf-500" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">{stats.completed}</p>
            <p className="text-xs text-gray-500 mt-0.5">已完成</p>
          </div>
        </div>

        <div className="card p-2 mt-6 mb-6">
          <div className="flex gap-1">
            {(Object.keys(tabConfig) as FloristTab[]).map((tabKey) => {
              const tab = tabConfig[tabKey];
              const TabIcon = tab.icon;
              const isActive = activeTab === tabKey;
              const count =
                tabKey === "pending"
                  ? mockPendingOrders.length
                  : tabKey === "making"
                  ? mockMakingOrders.length
                  : mockCompletedOrders.length;
              return (
                <button
                  key={tabKey}
                  onClick={() => setActiveTab(tabKey)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 px-3 py-3 rounded-xl font-medium transition-all duration-300 text-sm",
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
                        isActive ? "bg-white/20 text-white" : "bg-cream-200 text-gray-600"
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
          <div className="py-16">
            <LoadingSpinner size="lg" label="加载订单..." />
          </div>
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            type="orders"
            title={tabConfig[activeTab].label + "暂无订单"}
            description="保持在线，新订单会自动推送给您~"
          />
        ) : (
          <div className="space-y-4 pb-8">
            {filteredOrders.map((order, index) => (
              <div key={order.id} style={{ animationDelay: `${index * 0.1}s` }}>
                <OrderCard
                  order={order}
                  onAccept={handleAcceptOrder}
                  onStartMaking={handleStartMaking}
                  onCompleteMaking={handleCompleteMaking}
                  onShowSubstitution={setSubstitutionModal}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {substitutionModal && (
        <SubstitutionModal
          substitution={substitutionModal}
          onClose={() => setSubstitutionModal(null)}
          onConfirm={handleSubstitutionConfirm}
        />
      )}
    </div>
  );
}
