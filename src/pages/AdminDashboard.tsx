import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ClipboardList,
  RefreshCw,
  CreditCard,
  Flower2,
  UserCheck,
  Bike,
  DollarSign,
  AlertTriangle,
  Repeat,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Menu,
  X,
  Flower,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useOrderStore } from "@/store/orderStore";
import { cn } from "@/lib/utils";
import type { Order, DashboardStats } from "../../shared/types";

type AdminPage = "dashboard" | "products" | "inventory" | "orders" | "substitution" | "subscription";

const menuItems: { key: AdminPage; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "数据看板", icon: LayoutDashboard },
  { key: "products", label: "商品管理", icon: Package },
  { key: "inventory", label: "库存管理", icon: Warehouse },
  { key: "orders", label: "订单监控", icon: ClipboardList },
  { key: "substitution", label: "Substitution规则", icon: RefreshCw },
  { key: "subscription", label: "订阅计费", icon: CreditCard },
];

const mockStats: DashboardStats = {
  todayOrders: 128,
  pendingFlorist: 12,
  pendingRider: 8,
  todayRevenue: 45680,
  lowStockAlerts: 5,
  substitutionPending: 3,
};

const mockRecentOrders: Order[] = [
  {
    id: "order-admin-001",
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
    isAnonymous: false,
    createdAt: new Date(Date.now() - 600000).toISOString(),
  },
  {
    id: "order-admin-002",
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
      {
        productId: "prod-008",
        productName: "永生花音乐盒",
        productImage: "https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400",
        quantity: 1,
        price: 699,
      },
    ],
    totalAmount: 1298,
    status: "making",
    deliverySlotId: "slot-004",
    isAnonymous: false,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: "order-admin-003",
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
    status: "delivering",
    deliverySlotId: "slot-002",
    isAnonymous: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "order-admin-004",
    userId: "user-4",
    userName: "陈先生",
    userPhone: "13800138004",
    userAddress: "上海市黄浦区外滩中心",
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
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

const weeklyOrderData = [
  { day: "周一", orders: 85, revenue: 28500 },
  { day: "周二", orders: 92, revenue: 31200 },
  { day: "周三", orders: 78, revenue: 26800 },
  { day: "周四", orders: 105, revenue: 36700 },
  { day: "周五", orders: 132, revenue: 45800 },
  { day: "周六", orders: 156, revenue: 52300 },
  { day: "周日", orders: 128, revenue: 45680 },
];

interface SidebarProps {
  currentPage: AdminPage;
  onNavigate: (page: AdminPage) => void;
  isOpen: boolean;
  onClose: () => void;
}

function Sidebar({ currentPage, onNavigate, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-cream-200 flex flex-col transition-transform duration-300",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="p-5 border-b border-cream-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center">
              <Flower className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-gray-800">花语轩</h1>
              <p className="text-xs text-gray-400">管理后台</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 hover:bg-cream-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {menuItems.map((item) => {
            const ItemIcon = item.icon;
            const isActive = currentPage === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  onNavigate(item.key);
                  onClose();
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 text-sm",
                  isActive
                    ? "bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-soft"
                    : "text-gray-600 hover:bg-rose-50 hover:text-rose-600"
                )}
              >
                <ItemIcon className="w-5 h-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-cream-100">
          <div className="flex items-center gap-3 p-3 bg-cream-50 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-300 to-rose-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">管</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">管理员</p>
              <p className="text-xs text-gray-500">admin@huayuxuan.com</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  trendUp,
  color,
  onClick,
}: {
  icon: typeof Flower2;
  label: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
  color: "rose" | "leaf" | "gold" | "indigo" | "amber" | "cyan";
  onClick?: () => void;
}) {
  const colorMap = {
    rose: { bg: "bg-rose-50", text: "text-rose-500" },
    leaf: { bg: "bg-leaf-50", text: "text-leaf-500" },
    gold: { bg: "bg-gold-50", text: "text-gold-500" },
    indigo: { bg: "bg-indigo-50", text: "text-indigo-500" },
    amber: { bg: "bg-amber-50", text: "text-amber-500" },
    cyan: { bg: "bg-cyan-50", text: "text-cyan-500" },
  };
  const c = colorMap[color];

  return (
    <div
      onClick={onClick}
      className={cn(
        "card p-5 animate-slide-up hover:shadow-hover hover:-translate-y-0.5 transition-all duration-300",
        onClick && "cursor-pointer"
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center", c.bg)}>
          <Icon className={cn("w-5 h-5", c.text)} />
        </div>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
              trendUp ? "bg-leaf-50 text-leaf-600" : "bg-rose-50 text-rose-600"
            )}
          >
            {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl md:text-3xl font-bold text-gray-800 mb-1">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}

function BarChart({ data }: { data: { day: string; orders: number; revenue: number }[] }) {
  const maxOrders = Math.max(...data.map((d) => d.orders));

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif font-bold text-gray-800 text-lg">本周订单趋势</h3>
          <p className="text-sm text-gray-500">近7天订单量与营收情况</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-gradient-to-t from-rose-400 to-rose-500" />
            订单量
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-gold-400" />
            营收
          </span>
        </div>
      </div>

      <div className="h-56 flex items-end justify-between gap-2 md:gap-4">
        {data.map((d, i) => {
          const height = (d.orders / maxOrders) * 100;
          return (
            <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col items-center justify-end h-44 relative">
                <span className="text-xs font-medium text-gray-600 mb-1">{d.orders}</span>
                <div
                  className="w-full max-w-[40px] rounded-t-xl bg-gradient-to-t from-rose-400 to-rose-500 transition-all duration-500"
                  style={{ height: `${height}%`, animationDelay: `${i * 0.1}s` }}
                />
              </div>
              <span className="text-xs text-gray-500">{d.day}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-5 border-t border-cream-100 grid grid-cols-7 gap-2">
        {data.map((d) => (
          <div key={d.day} className="text-center">
            <p className="text-xs text-gray-400">营收</p>
            <p className="text-sm font-bold text-gold-600">¥{(d.revenue / 1000).toFixed(1)}k</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LineChart({ data }: { data: { day: string; orders: number; revenue: number }[] }) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue));
  const minRevenue = Math.min(...data.map((d) => d.revenue));
  const range = maxRevenue - minRevenue || 1;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((d.revenue - minRevenue) / range) * 80 - 10;
    return `${x},${y}`;
  }).join(" ");

  const areaPoints = `0,100 ${points} 100,100`;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif font-bold text-gray-800 text-lg">营收趋势</h3>
          <p className="text-sm text-gray-500">近7天营收变化</p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-leaf-50 text-leaf-600 rounded-full text-xs font-medium">
          <ArrowUpRight className="w-3 h-3" />
          +18.2%
        </span>
      </div>

      <div className="relative h-44">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="revenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D98B90" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#D98B90" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={areaPoints} fill="url(#revenueGradient)" />
          <polyline
            points={points}
            fill="none"
            stroke="#D98B90"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          {data.map((_, i) => {
            const x = (i / (data.length - 1)) * 100;
            const y = 100 - ((data[i].revenue - minRevenue) / range) * 80 - 10;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="2"
                fill="#fff"
                stroke="#D98B90"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
      </div>

      <div className="mt-4 flex justify-between text-xs text-gray-400">
        {data.map((d) => (
          <span key={d.day}>{d.day}</span>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState<AdminPage>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isLoading } = useOrderStore();

  const handleNavigate = (page: AdminPage) => {
    setCurrentPage(page);
    const routes: Record<AdminPage, string> = {
      dashboard: "/admin",
      products: "/admin/products",
      inventory: "/admin/inventory",
      orders: "/admin/orders",
      substitution: "/admin/substitution",
      subscription: "/admin/subscription",
    };
    navigate(routes[page]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50">
        <LoadingSpinner size="xl" label="加载中..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 flex">
      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-cream-200 px-4 md:px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-cream-100 rounded-xl transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg md:text-xl font-serif font-bold text-gray-800">数据看板</h1>
              <p className="text-xs text-gray-400">
                {new Date().toLocaleDateString("zh-CN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  weekday: "long",
                })}
              </p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-6">
            <StatCard
              icon={Flower2}
              label="今日订单"
              value={mockStats.todayOrders}
              trend="12%"
              trendUp
              color="rose"
              onClick={() => handleNavigate("orders")}
            />
            <StatCard
              icon={UserCheck}
              label="待花艺师接单"
              value={mockStats.pendingFlorist}
              color="indigo"
              onClick={() => handleNavigate("orders")}
            />
            <StatCard
              icon={Bike}
              label="待骑手接单"
              value={mockStats.pendingRider}
              color="cyan"
              onClick={() => handleNavigate("orders")}
            />
            <StatCard
              icon={DollarSign}
              label="今日营收"
              value={`¥${(mockStats.todayRevenue / 1000).toFixed(1)}k`}
              trend="18.2%"
              trendUp
              color="gold"
            />
            <StatCard
              icon={AlertTriangle}
              label="低库存预警"
              value={mockStats.lowStockAlerts}
              color="amber"
              onClick={() => handleNavigate("inventory")}
            />
            <StatCard
              icon={Repeat}
              label="待确认Substitution"
              value={mockStats.substitutionPending}
              color="leaf"
              onClick={() => handleNavigate("substitution")}
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-4 md:gap-6 mb-6">
            <BarChart data={weeklyOrderData} />
            <LineChart data={weeklyOrderData} />
          </div>

          <div className="card">
            <div className="p-5 border-b border-cream-100 flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-gray-800 text-lg">最新订单</h3>
                <p className="text-sm text-gray-500">最近更新的订单列表</p>
              </div>
              <button
                onClick={() => handleNavigate("orders")}
                className="flex items-center gap-1 text-sm text-rose-600 hover:text-rose-700 font-medium transition-colors"
              >
                查看全部
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-cream-50/50">
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      订单号
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      用户
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      商品
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      金额
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      状态
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      时间
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {mockRecentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-cream-50/50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-gray-800">
                        {order.id}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-sm text-gray-800">{order.userName}</p>
                          <p className="text-xs text-gray-400">{order.userPhone}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-800 line-clamp-1 max-w-[200px]">
                          {order.items.map((i) => i.productName).join("、")}
                        </p>
                        <p className="text-xs text-gray-400">
                          共 {order.items.reduce((s, i) => s + i.quantity, 0)} 件
                        </p>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-sm font-bold text-rose-600">¥{order.totalAmount}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <StatusBadge status={order.status} type="order" size="sm" />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleString("zh-CN", {
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
