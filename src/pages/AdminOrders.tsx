import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ClipboardList,
  RefreshCw,
  CreditCard,
  Search,
  Filter,
  Menu,
  X,
  Flower,
  ChevronRight,
  Eye,
  Route,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import { cn } from "@/lib/utils";
import type { Order, OrderStatus } from "../../shared/types";

type AdminPage = "dashboard" | "products" | "inventory" | "orders" | "substitution" | "subscription";

const menuItems: { key: AdminPage; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "数据看板", icon: LayoutDashboard },
  { key: "products", label: "商品管理", icon: Package },
  { key: "inventory", label: "库存管理", icon: Warehouse },
  { key: "orders", label: "订单监控", icon: ClipboardList },
  { key: "substitution", label: "Substitution规则", icon: RefreshCw },
  { key: "subscription", label: "订阅计费", icon: CreditCard },
];

const statusFilters: { key: OrderStatus | "all"; label: string }[] = [
  { key: "all", label: "全部状态" },
  { key: "pending_payment", label: "待支付" },
  { key: "paid", label: "已支付" },
  { key: "pending_florist", label: "待花艺师接单" },
  { key: "florist_accepted", label: "花艺师已接单" },
  { key: "making", label: "制作中" },
  { key: "completed_making", label: "制作完成" },
  { key: "pending_rider", label: "待骑手接单" },
  { key: "rider_accepted", label: "骑手已接单" },
  { key: "picked_up", label: "已取货" },
  { key: "delivering", label: "配送中" },
  { key: "delivered", label: "已送达" },
  { key: "completed", label: "已完成" },
  { key: "cancelled", label: "已取消" },
];

const mockOrders: Order[] = [
  {
    id: "order-admin-001",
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
    status: "pending_florist",
    deliverySlotId: "slot-003",
    isAnonymous: false,
    createdAt: new Date(Date.now() - 600000).toISOString(),
    floristName: "待分配",
    riderName: "待分配",
  },
  {
    id: "order-admin-002",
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
    floristId: "florist-001",
    floristName: "林小艺",
    riderName: "待分配",
  },
  {
    id: "order-admin-003",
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
    status: "delivering",
    deliverySlotId: "slot-002",
    isAnonymous: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    floristId: "florist-002",
    floristName: "陈花艺",
    riderId: "rider-002",
    riderName: "李飞快",
  },
  {
    id: "order-admin-004",
    userId: "user-4",
    userName: "陈先生",
    userPhone: "13800138004",
    userAddress: "上海市黄浦区中山东一路12号外滩12号大楼",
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
    floristId: "florist-001",
    floristName: "林小艺",
    riderId: "rider-001",
    riderName: "张速达",
  },
  {
    id: "order-admin-005",
    userId: "user-5",
    userName: "赵女士",
    userPhone: "13800138005",
    userAddress: "上海市长宁区虹桥路1438号",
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
    status: "cancelled",
    deliverySlotId: "slot-005",
    isAnonymous: false,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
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
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={onClose} />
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
              <p className="text-xs text-gray-400">admin@huayuxuan.com</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminOrders() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState<AdminPage>("orders");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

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

  const filteredOrders = mockOrders.filter((order) => {
    const matchKeyword =
      order.id.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      order.userName.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      order.userPhone.includes(searchKeyword);
    const matchStatus = statusFilter === "all" || order.status === statusFilter;
    return matchKeyword && matchStatus;
  });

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
              <h1 className="text-lg md:text-xl font-serif font-bold text-gray-800">订单监控</h1>
              <p className="text-xs text-gray-400">实时监控所有订单状态</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="card p-4 mb-6">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索订单号、用户姓名、手机号..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as OrderStatus | "all")}
                  className="px-4 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all min-w-[160px]"
                >
                  {statusFilters.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {statusFilters.slice(0, 8).map((f) => {
              const isActive = statusFilter === f.key;
              const count =
                f.key === "all"
                  ? mockOrders.length
                  : mockOrders.filter((o) => o.status === f.key).length;
              return (
                <button
                  key={f.key}
                  onClick={() => setStatusFilter(f.key)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                    isActive
                      ? "bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-soft"
                      : "bg-white text-gray-600 hover:bg-rose-50 hover:text-rose-600 border border-cream-200"
                  )}
                >
                  {f.label}
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-full text-xs",
                      isActive ? "bg-white/20 text-white" : "bg-cream-100 text-gray-500"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="card overflow-hidden">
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
                      花艺师
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      骑手
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      状态
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      时间
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-cream-50/50 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-800">{order.id}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-sm text-gray-800">{order.userName}</p>
                          <p className="text-xs text-gray-400">{order.userPhone}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-800 line-clamp-1 max-w-[180px]">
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
                        <span className="text-sm text-gray-600">{order.floristName || "-"}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-600">{order.riderName || "-"}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <StatusBadge status={order.status} type="order" size="sm" />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => navigate(`/orders/${order.id}`)}
                            className="p-2 hover:bg-rose-50 rounded-lg transition-colors group"
                            title="查看详情"
                          >
                            <Eye className="w-4 h-4 text-gray-400 group-hover:text-rose-500" />
                          </button>
                          <button
                            className="p-2 hover:bg-rose-50 rounded-lg transition-colors group"
                            title="全链路状态"
                          >
                            <Route className="w-4 h-4 text-gray-400 group-hover:text-rose-500" />
                          </button>
                          <ChevronRight className="w-4 h-4 text-gray-300" />
                        </div>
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
