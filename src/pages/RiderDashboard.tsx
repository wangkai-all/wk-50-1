import { useState } from "react";
import {
  Clock,
  Package,
  Bike,
  CheckCircle2,
  MapPin,
  Navigation,
  Star,
  ToggleLeft,
  ToggleRight,
  Snowflake,
  Camera,
  Upload,
  X,
  TrendingUp,
  Phone,
  Clock3,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useOrderStore } from "@/store/orderStore";
import { cn } from "@/lib/utils";
import type { DeliveryAssignment, Order } from "../../shared/types";

type RiderTab = "pending" | "picking" | "delivering" | "completed";

const tabConfig: Record<RiderTab, { label: string; statuses: string[]; icon: typeof Clock }> = {
  pending: {
    label: "待接单",
    statuses: ["pending"],
    icon: Clock,
  },
  picking: {
    label: "取货中",
    statuses: ["assigned"],
    icon: Package,
  },
  delivering: {
    label: "配送中",
    statuses: ["picked", "delivering"],
    icon: Bike,
  },
  completed: {
    label: "已完成",
    statuses: ["completed"],
    icon: CheckCircle2,
  },
};

const mockRider = {
  id: "rider-001",
  name: "张速达",
  avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
  hasColdChain: true,
  rating: 4.9,
  completedDeliveries: 2341,
};

const mockOrders: Order[] = [
  {
    id: "order-rd-001",
    userId: "user-1",
    userName: "张女士",
    userPhone: "13800138001",
    userAddress: "上海市静安区南京西路1788号国际中心18楼",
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
    status: "pending_rider",
    deliverySlotId: "slot-003",
    isAnonymous: false,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: "order-rd-002",
    userId: "user-2",
    userName: "王先生",
    userPhone: "13800138002",
    userAddress: "上海市浦东新区陆家嘴环路1000号恒生银行大厦25楼",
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
    status: "pending_rider",
    deliverySlotId: "slot-004",
    isAnonymous: false,
    createdAt: new Date(Date.now() - 3000000).toISOString(),
  },
];

const mockPendingAssignments: DeliveryAssignment[] = [
  {
    id: "da-001",
    orderId: "order-rd-001",
    order: mockOrders[0],
    distanceKm: 1.2,
    estimatedMinutes: 15,
    requireColdChain: true,
    status: "pending",
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: "da-002",
    orderId: "order-rd-002",
    order: mockOrders[1],
    distanceKm: 2.5,
    estimatedMinutes: 25,
    requireColdChain: false,
    status: "pending",
    createdAt: new Date(Date.now() - 3000000).toISOString(),
  },
];

const mockPickingOrder: Order = {
  id: "order-rd-003",
  userId: "user-3",
  userName: "刘小姐",
  userPhone: "13800138003",
  userAddress: "上海市徐汇区衡山路100号汇金广场A座1202",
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
  status: "rider_accepted",
  deliverySlotId: "slot-002",
  isAnonymous: true,
  createdAt: new Date(Date.now() - 5400000).toISOString(),
};

const mockPickingAssignment: DeliveryAssignment = {
  id: "da-003",
  orderId: "order-rd-003",
  order: mockPickingOrder,
  distanceKm: 0.8,
  estimatedMinutes: 10,
  requireColdChain: false,
  status: "assigned",
  createdAt: new Date(Date.now() - 5400000).toISOString(),
};

const mockDeliveringOrder: Order = {
  id: "order-rd-004",
  userId: "user-4",
  userName: "陈先生",
  userPhone: "13800138004",
  userAddress: "上海市黄浦区中山东一路12号外滩12号大楼",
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
  status: "delivering",
  deliverySlotId: "slot-001",
  isAnonymous: false,
  createdAt: new Date(Date.now() - 7200000).toISOString(),
};

const mockDeliveringAssignment: DeliveryAssignment = {
  id: "da-004",
  orderId: "order-rd-004",
  order: mockDeliveringOrder,
  distanceKm: 3.2,
  estimatedMinutes: 30,
  requireColdChain: true,
  status: "delivering",
  createdAt: new Date(Date.now() - 7200000).toISOString(),
};

const mockCompletedAssignments: DeliveryAssignment[] = [
  {
    id: "da-005",
    orderId: "order-rd-005",
    order: {
      id: "order-rd-005",
      userId: "user-5",
      userName: "赵女士",
      userPhone: "13800138005",
      userAddress: "上海市长宁区虹桥路1438号",
      items: [
        {
          productId: "prod-006",
          productName: "香槟之恋",
          productImage: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?w=400",
          quantity: 1,
          price: 429,
        },
      ],
      totalAmount: 429,
      status: "completed",
      deliverySlotId: "slot-001",
      isAnonymous: false,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    distanceKm: 2.1,
    estimatedMinutes: 20,
    requireColdChain: false,
    status: "completed",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

interface PhotoUploadModalProps {
  orderId: string;
  onClose: () => void;
  onUpload: () => void;
}

function PhotoUploadModal({ orderId, onClose, onUpload }: PhotoUploadModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="card w-full max-w-md animate-scale-in">
        <div className="p-5 border-b border-cream-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
              <Camera className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-gray-800">送达照片上传</h3>
              <p className="text-xs text-gray-500">订单号：{orderId}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-cream-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-5">
          <div className="border-2 border-dashed border-cream-300 rounded-2xl p-8 text-center hover:border-rose-300 hover:bg-rose-50/30 transition-colors cursor-pointer">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-rose-50 flex items-center justify-center">
              <Upload className="w-8 h-8 text-rose-400" />
            </div>
            <p className="text-sm font-medium text-gray-700 mb-1">点击或拖拽上传照片</p>
            <p className="text-xs text-gray-400">支持 JPG、PNG 格式，建议拍摄花束和签收场景</p>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-square rounded-xl bg-cream-100 flex items-center justify-center">
                <Camera className="w-6 h-6 text-cream-400" />
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 border-t border-cream-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 btn-secondary text-sm py-2.5"
          >
            取消
          </button>
          <button
            onClick={onUpload}
            className="flex-1 btn-primary text-sm py-2.5"
          >
            确认送达
          </button>
        </div>
      </div>
    </div>
  );
}

function AssignmentCard({
  assignment,
  onAccept,
  onPickUp,
  onDelivered,
}: {
  assignment: DeliveryAssignment;
  onAccept?: (assignmentId: string) => void;
  onPickUp?: (assignmentId: string) => void;
  onDelivered?: (assignmentId: string) => void;
}) {
  const { order, distanceKm, estimatedMinutes, requireColdChain, status } = assignment;

  return (
    <div className="card overflow-hidden animate-slide-up">
      <div className="p-4 border-b border-cream-100 flex flex-wrap items-center justify-between gap-3 bg-cream-50/50">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm text-gray-500">订单号：{order.id}</span>
          <StatusBadge status={order.status} type="order" size="sm" />
        </div>
        {requireColdChain && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-cyan-50 text-cyan-600 rounded-full text-xs font-medium">
            <Snowflake className="w-3 h-3" />
            冷链配送
          </span>
        )}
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
              共 {order.items.reduce((sum, i) => sum + i.quantity, 0)} 件
            </p>
            <p className="text-lg font-bold text-rose-600 mt-1">¥{order.totalAmount}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-cream-50 rounded-xl">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
              <Navigation className="w-3.5 h-3.5 text-rose-500" />
              距离
            </div>
            <p className="font-bold text-gray-800">{distanceKm} km</p>
          </div>
          <div className="p-3 bg-cream-50 rounded-xl">
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
              <Clock3 className="w-3.5 h-3.5 text-gold-500" />
              预计
            </div>
            <p className="font-bold text-gray-800">{estimatedMinutes} 分钟</p>
          </div>
        </div>

        <div className="p-3 bg-gradient-to-r from-rose-50 to-gold-50 rounded-xl border border-rose-100">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 mb-0.5">配送地址</p>
              <p className="text-sm font-medium text-gray-800">{order.userAddress}</p>
              <p className="text-sm text-gray-600 mt-1">{order.userName} · {order.userPhone}</p>
            </div>
            <a
              href={`tel:${order.userPhone}`}
              className="p-2 bg-rose-500 text-white rounded-xl hover:bg-rose-600 transition-colors flex-shrink-0"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        </div>

        {order.isAnonymous && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 rounded-full text-xs text-purple-600">
            🎭 匿名送花，请勿提及订购人信息
          </div>
        )}

        <div className="flex gap-3 pt-2">
          {status === "pending" && (
            <button
              onClick={() => onAccept?.(assignment.id)}
              className="flex-1 btn-primary text-sm py-2.5 flex items-center justify-center gap-2"
            >
              <Bike className="w-4 h-4" />
              接单配送
            </button>
          )}
          {status === "assigned" && (
            <button
              onClick={() => onPickUp?.(assignment.id)}
              className="flex-1 btn-primary text-sm py-2.5 flex items-center justify-center gap-2"
            >
              <Package className="w-4 h-4" />
              确认取货
            </button>
          )}
          {status === "delivering" && (
            <button
              onClick={() => onDelivered?.(assignment.id)}
              className="flex-1 btn-primary text-sm py-2.5 flex items-center justify-center gap-2 bg-gradient-to-r from-leaf-400 to-leaf-500"
            >
              <CheckCircle2 className="w-4 h-4" />
              确认送达
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RiderDashboard() {
  const [isOnline, setIsOnline] = useState(true);
  const [activeTab, setActiveTab] = useState<RiderTab>("pending");
  const [photoModalOrderId, setPhotoModalOrderId] = useState<string | null>(null);
  const { updateDeliveryStatus, isLoading } = useOrderStore();

  const stats = {
    pending: mockPendingAssignments.length,
    picking: 1,
    delivering: 1,
    todayCompleted: mockCompletedAssignments.length,
  };

  const getFilteredAssignments = (): DeliveryAssignment[] => {
    if (activeTab === "pending") return mockPendingAssignments;
    if (activeTab === "picking") return [mockPickingAssignment];
    if (activeTab === "delivering") return [mockDeliveringAssignment];
    return mockCompletedAssignments;
  };

  const filteredAssignments = getFilteredAssignments();

  const handleAccept = async (assignmentId: string) => {
    await updateDeliveryStatus(assignmentId, "assigned");
  };

  const handlePickUp = async (assignmentId: string) => {
    await updateDeliveryStatus(assignmentId, "picked");
  };

  const handleDelivered = (assignmentId: string) => {
    const assignment = [...mockDeliveringAssignment ? [mockDeliveringAssignment] : [], ...mockCompletedAssignments]
      .find(a => a.id === assignmentId);
    if (assignment) {
      setPhotoModalOrderId(assignment.orderId);
    }
  };

  const handlePhotoUploadConfirm = async () => {
    if (photoModalOrderId) {
      const assignment = mockDeliveringAssignment;
      await updateDeliveryStatus(assignment.id, "completed");
    }
    setPhotoModalOrderId(null);
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <div className="bg-gradient-to-br from-leaf-500 via-leaf-600 to-leaf-700 pb-16">
        <div className="container mx-auto px-4 pt-6">
          <div className="flex items-center justify-between text-white">
            <div>
              <h1 className="text-2xl font-serif font-bold mb-1">骑手工作台</h1>
              <p className="text-leaf-100 text-sm">准时送达每一束芬芳</p>
            </div>
            <button
              onClick={() => setIsOnline(!isOnline)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors"
            >
              {isOnline ? (
                <ToggleRight className="w-6 h-6 text-white" />
              ) : (
                <ToggleLeft className="w-6 h-6 text-leaf-200" />
              )}
              <span className="text-sm font-medium">{isOnline ? "在线" : "离线"}</span>
            </button>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="relative">
              <img
                src={mockRider.avatar}
                alt={mockRider.name}
                className="w-16 h-16 rounded-full border-4 border-white/30 object-cover"
              />
              {isOnline && (
                <span className="absolute bottom-0 right-0 w-5 h-5 bg-gold-400 rounded-full border-3 border-white" />
              )}
            </div>
            <div className="text-white">
              <h2 className="text-xl font-bold">{mockRider.name}</h2>
              <div className="flex items-center gap-3 mt-1">
                <span className="flex items-center gap-1 text-sm">
                  <Star className="w-3.5 h-3.5 text-gold-300 fill-gold-300" />
                  {mockRider.rating}
                </span>
                <span className="flex items-center gap-1 text-sm text-leaf-100">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {mockRider.completedDeliveries}单
                </span>
                {mockRider.hasColdChain && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/20 rounded-full text-xs">
                    <Snowflake className="w-3 h-3" />
                    冷链
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-10">
        <div className="grid grid-cols-4 gap-2 md:gap-3">
          <div className="card p-3 md:p-4 animate-slide-up stagger-1">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-amber-50 flex items-center justify-center">
                <Clock className="w-4 h-4 md:w-5 md:h-5 text-amber-500" />
              </div>
              {stats.pending > 0 && (
                <span className="px-1.5 py-0.5 bg-amber-100 text-amber-600 text-xs rounded-full">
                  {stats.pending}
                </span>
              )}
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.pending}</p>
            <p className="text-xs text-gray-500 mt-0.5">待取货</p>
          </div>

          <div className="card p-3 md:p-4 animate-slide-up stagger-2">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <Package className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
              </div>
              {stats.picking > 0 && (
                <span className="px-1.5 py-0.5 bg-blue-100 text-blue-600 text-xs rounded-full">
                  {stats.picking}
                </span>
              )}
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.picking}</p>
            <p className="text-xs text-gray-500 mt-0.5">取货中</p>
          </div>

          <div className="card p-3 md:p-4 animate-slide-up stagger-3">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-rose-50 flex items-center justify-center">
                <Bike className="w-4 h-4 md:w-5 md:h-5 text-rose-500" />
              </div>
              {stats.delivering > 0 && (
                <span className="px-1.5 py-0.5 bg-rose-100 text-rose-600 text-xs rounded-full">
                  {stats.delivering}
                </span>
              )}
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.delivering}</p>
            <p className="text-xs text-gray-500 mt-0.5">配送中</p>
          </div>

          <div className="card p-3 md:p-4 animate-slide-up stagger-4">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-leaf-50 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-leaf-500" />
              </div>
              <TrendingUp className="w-3.5 h-3.5 md:w-4 md:h-4 text-leaf-500" />
            </div>
            <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.todayCompleted}</p>
            <p className="text-xs text-gray-500 mt-0.5">今日完成</p>
          </div>
        </div>

        <div className="card p-2 mt-6 mb-6">
          <div className="flex gap-1">
            {(Object.keys(tabConfig) as RiderTab[]).map((tabKey) => {
              const tab = tabConfig[tabKey];
              const TabIcon = tab.icon;
              const isActive = activeTab === tabKey;
              const count =
                tabKey === "pending"
                  ? stats.pending
                  : tabKey === "picking"
                  ? stats.picking
                  : tabKey === "delivering"
                  ? stats.delivering
                  : stats.todayCompleted;
              return (
                <button
                  key={tabKey}
                  onClick={() => setActiveTab(tabKey)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 px-2 py-2.5 md:py-3 rounded-xl font-medium transition-all duration-300 text-xs md:text-sm",
                    isActive
                      ? "bg-gradient-to-r from-leaf-500 to-leaf-600 text-white shadow-soft"
                      : "text-gray-600 hover:bg-leaf-50 hover:text-leaf-600"
                  )}
                >
                  <TabIcon className="w-4 h-4" />
                  {tab.label}
                  {count > 0 && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded-full text-xs",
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
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            type="orders"
            title={tabConfig[activeTab].label + "暂无订单"}
            description="保持在线，新订单会自动推送给您~"
          />
        ) : (
          <div className="space-y-4 pb-8">
            {filteredAssignments.map((assignment, index) => (
              <div key={assignment.id} style={{ animationDelay: `${index * 0.1}s` }}>
                <AssignmentCard
                  assignment={assignment}
                  onAccept={handleAccept}
                  onPickUp={handlePickUp}
                  onDelivered={handleDelivered}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {photoModalOrderId && (
        <PhotoUploadModal
          orderId={photoModalOrderId}
          onClose={() => setPhotoModalOrderId(null)}
          onUpload={handlePhotoUploadConfirm}
        />
      )}
    </div>
  );
}
