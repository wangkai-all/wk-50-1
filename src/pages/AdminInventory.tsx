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
  Menu,
  X,
  Flower,
  Calendar,
  AlertTriangle,
  TrendingDown,
  Building2,
  ChevronDown,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { StoreInventory } from "../../shared/types";

type AdminPage = "dashboard" | "products" | "inventory" | "orders" | "substitution" | "subscription";

const menuItems: { key: AdminPage; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "数据看板", icon: LayoutDashboard },
  { key: "products", label: "商品管理", icon: Package },
  { key: "inventory", label: "库存管理", icon: Warehouse },
  { key: "orders", label: "订单监控", icon: ClipboardList },
  { key: "substitution", label: "Substitution规则", icon: RefreshCw },
  { key: "subscription", label: "订阅计费", icon: CreditCard },
];

const mockInventories: StoreInventory[] = [
  {
    id: "inv-001",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-001",
    skuName: "厄瓜多尔红玫瑰",
    quantity: 500,
    reservedQuantity: 89,
    receivedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 5).toISOString(),
    wastage: 12,
  },
  {
    id: "inv-002",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-002",
    skuName: "荷兰白玫瑰",
    quantity: 300,
    reservedQuantity: 45,
    receivedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 4).toISOString(),
    wastage: 8,
  },
  {
    id: "inv-003",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-003",
    skuName: "肯尼亚粉玫瑰",
    quantity: 95,
    reservedQuantity: 56,
    receivedAt: new Date(Date.now() - 86400000).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 6).toISOString(),
    wastage: 5,
  },
  {
    id: "inv-004",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-004",
    skuName: "香槟玫瑰",
    quantity: 180,
    reservedQuantity: 32,
    receivedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 6).toISOString(),
    wastage: 3,
  },
  {
    id: "inv-005",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-005",
    skuName: "向日葵",
    quantity: 72,
    reservedQuantity: 28,
    receivedAt: new Date(Date.now() - 86400000).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 5).toISOString(),
    wastage: 15,
  },
  {
    id: "inv-006",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-006",
    skuName: "满天星",
    quantity: 800,
    reservedQuantity: 120,
    receivedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 6).toISOString(),
    wastage: 22,
  },
  {
    id: "inv-007",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-007",
    skuName: "洋桔梗",
    quantity: 65,
    reservedQuantity: 38,
    receivedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 7).toISOString(),
    wastage: 6,
  },
  {
    id: "inv-008",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-008",
    skuName: "绣球花",
    quantity: 48,
    reservedQuantity: 15,
    receivedAt: new Date(Date.now() - 86400000).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 2).toISOString(),
    wastage: 4,
  },
  {
    id: "inv-009",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-009",
    skuName: "郁金香",
    quantity: 120,
    reservedQuantity: 5,
    receivedAt: new Date().toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 6).toISOString(),
    wastage: 2,
  },
  {
    id: "inv-010",
    storeId: "store-001",
    storeName: "花语轩·旗舰店",
    skuId: "sku-010",
    skuName: "尤加利叶",
    quantity: 600,
    reservedQuantity: 95,
    receivedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    expireAt: new Date(Date.now() + 86400000 * 9).toISOString(),
    wastage: 18,
  },
];

const stores = [
  { id: "all", name: "全部门店" },
  { id: "store-001", name: "花语轩·旗舰店" },
  { id: "store-002", name: "花语轩·浦东店" },
  { id: "store-003", name: "花语轩·徐汇店" },
];

const LOW_STOCK_THRESHOLD = 100;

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

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function getDaysUntilExpire(expireAt: string): number {
  const now = new Date();
  const expire = new Date(expireAt);
  return Math.ceil((expire.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export default function AdminInventory() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState<AdminPage>("inventory");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState("all");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [showWastageModal, setShowWastageModal] = useState(false);
  const [selectedSku, setSelectedSku] = useState<StoreInventory | null>(null);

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

  const filteredInventories = mockInventories.filter((inv) => {
    const matchStore = selectedStore === "all" || inv.storeId === selectedStore;
    const matchKeyword = inv.skuName.toLowerCase().includes(searchKeyword.toLowerCase());
    const matchLowStock = !showLowStockOnly || inv.quantity < LOW_STOCK_THRESHOLD;
    return matchStore && matchKeyword && matchLowStock;
  });

  const lowStockCount = mockInventories.filter(
    (inv) => inv.quantity < LOW_STOCK_THRESHOLD
  ).length;

  const totalWastage = mockInventories.reduce((sum, inv) => sum + inv.wastage, 0);

  const handleOpenWastage = (inv: StoreInventory) => {
    setSelectedSku(inv);
    setShowWastageModal(true);
  };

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
              <h1 className="text-lg md:text-xl font-serif font-bold text-gray-800">库存管理</h1>
              <p className="text-xs text-gray-400">管理门店花材库存</p>
            </div>
          </div>
          <button
            onClick={() => setShowWastageModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-xl font-medium shadow-soft hover:shadow-hover hover:scale-[1.02] transition-all duration-300 text-sm"
          >
            <FileText className="w-4 h-4" />
            损耗登记
          </button>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
            <div className="card p-5 animate-slide-up">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-leaf-50 flex items-center justify-center">
                  <Warehouse className="w-5 h-5 text-leaf-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {mockInventories.reduce((s, i) => s + i.quantity, 0)}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">总库存量</p>
            </div>

            <div className="card p-5 animate-slide-up stagger-1">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
                  <Package className="w-5 h-5 text-rose-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {mockInventories.reduce((s, i) => s + i.reservedQuantity, 0)}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">已预留库存</p>
            </div>

            <div className="card p-5 animate-slide-up stagger-2">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                </div>
                <span className="px-2 py-0.5 bg-amber-100 text-amber-600 text-xs rounded-full">
                  {lowStockCount}
                </span>
              </div>
              <p className="text-2xl font-bold text-amber-600">{lowStockCount}</p>
              <p className="text-xs text-gray-500 mt-0.5">低库存预警</p>
            </div>

            <div className="card p-5 animate-slide-up stagger-3">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-indigo-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">{totalWastage}</p>
              <p className="text-xs text-gray-500 mt-0.5">累计损耗</p>
            </div>
          </div>

          <div className="card p-4 mb-6">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索花材名称..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
                />
              </div>

              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  value={selectedStore}
                  onChange={(e) => setSelectedStore(e.target.value)}
                  className="pl-10 pr-10 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all appearance-none cursor-pointer min-w-[160px]"
                >
                  {stores.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>

              <button
                onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all",
                  showLowStockOnly
                    ? "bg-amber-100 text-amber-700"
                    : "bg-cream-50 text-gray-600 hover:bg-cream-100"
                )}
              >
                <AlertTriangle className="w-4 h-4" />
                仅显示低库存
              </button>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-cream-50/50">
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      花材
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      门店
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      现有库存
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      预留库存
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      入库时间
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      过期时间
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      损耗量
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {filteredInventories.map((inv) => {
                    const isLowStock = inv.quantity < LOW_STOCK_THRESHOLD;
                    const daysUntilExpire = getDaysUntilExpire(inv.expireAt);
                    const isExpiringSoon = daysUntilExpire <= 3;

                    return (
                      <tr
                        key={inv.id}
                        className={cn(
                          "hover:bg-cream-50/50 transition-colors",
                          isLowStock && "bg-amber-50/30"
                        )}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center flex-shrink-0">
                              <Flower className="w-5 h-5 text-rose-500" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-800">{inv.skuName}</p>
                              <p className="text-xs text-gray-400">{inv.skuId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600">
                          {inv.storeName}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "text-sm font-bold",
                                isLowStock ? "text-amber-600" : "text-gray-800"
                              )}
                            >
                              {inv.quantity}
                            </span>
                            {isLowStock && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-600 rounded-full text-xs font-medium">
                                <AlertTriangle className="w-3 h-3" />
                                低库存
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-600">{inv.reservedQuantity}</span>
                          <span className="text-xs text-gray-400 ml-1">
                            ({((inv.reservedQuantity / inv.quantity) * 100).toFixed(0)}%)
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
                            <Calendar className="w-3.5 h-3.5 text-leaf-500" />
                            {formatDate(inv.receivedAt)}
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 text-sm",
                                isExpiringSoon ? "text-rose-600 font-medium" : "text-gray-600"
                              )}
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(inv.expireAt)}
                            </span>
                            {isExpiringSoon && (
                              <span className="px-2 py-0.5 bg-rose-100 text-rose-600 rounded-full text-xs font-medium">
                                {daysUntilExpire}天后过期
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-sm text-indigo-600 font-medium">
                            <TrendingDown className="w-3.5 h-3.5" />
                            {inv.wastage}
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleOpenWastage(inv)}
                            className="px-3 py-1.5 bg-cream-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-cream-200 transition-colors"
                          >
                            登记损耗
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {showWastageModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="card w-full max-w-md animate-scale-in">
            <div className="p-5 border-b border-cream-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-indigo-500" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-gray-800">损耗登记</h3>
                  {selectedSku && (
                    <p className="text-xs text-gray-500">{selectedSku.skuName}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => {
                  setShowWastageModal(false);
                  setSelectedSku(null);
                }}
                className="p-2 hover:bg-cream-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">花材</label>
                <div className="px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm text-gray-600">
                  {selectedSku?.skuName || "请选择花材"}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">损耗数量</label>
                <input
                  type="number"
                  placeholder="请输入损耗数量"
                  className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">损耗原因</label>
                <textarea
                  placeholder="请描述损耗原因..."
                  rows={3}
                  className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all resize-none"
                />
              </div>
            </div>

            <div className="p-5 border-t border-cream-100 flex gap-3">
              <button
                onClick={() => {
                  setShowWastageModal(false);
                  setSelectedSku(null);
                }}
                className="flex-1 btn-secondary text-sm py-2.5"
              >
                取消
              </button>
              <button
                onClick={() => {
                  setShowWastageModal(false);
                  setSelectedSku(null);
                }}
                className="flex-1 btn-primary text-sm py-2.5"
              >
                确认登记
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
