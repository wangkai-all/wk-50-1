import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ClipboardList,
  RefreshCw,
  CreditCard,
  Plus,
  Edit2,
  Eye,
  EyeOff,
  Search,
  Filter,
  Menu,
  X,
  Flower,
  Tag,
  Clock,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product, FlowerSKU, Season, ProductType } from "../../shared/types";

type AdminPage = "dashboard" | "products" | "inventory" | "orders" | "substitution" | "subscription";
type ProductsTab = "products" | "skus";

const menuItems: { key: AdminPage; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "数据看板", icon: LayoutDashboard },
  { key: "products", label: "商品管理", icon: Package },
  { key: "inventory", label: "库存管理", icon: Warehouse },
  { key: "orders", label: "订单监控", icon: ClipboardList },
  { key: "substitution", label: "Substitution规则", icon: RefreshCw },
  { key: "subscription", label: "订阅计费", icon: CreditCard },
];

const mockProducts: Product[] = [
  {
    id: "prod-001",
    type: "bouquet",
    name: "浪漫红玫瑰",
    description: "33朵厄瓜多尔红玫瑰搭配满天星",
    price: 399,
    originalPrice: 499,
    flowers: [{ skuId: "sku-001", quantity: 33 }],
    images: ["https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400"],
    tags: ["热销", "情人节"],
    seasonTag: "all",
    isHot: true,
    stock: 50,
  },
  {
    id: "prod-002",
    type: "bouquet",
    name: "初恋粉",
    description: "19朵肯尼亚粉玫瑰搭配尤加利叶",
    price: 299,
    flowers: [{ skuId: "sku-003", quantity: 19 }],
    images: ["https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=400"],
    tags: ["新品"],
    seasonTag: "spring",
    isNew: true,
    stock: 40,
  },
  {
    id: "prod-003",
    type: "bouquet",
    name: "阳光向日葵",
    description: "9朵向日葵搭配尤加利",
    price: 199,
    flowers: [{ skuId: "sku-005", quantity: 9 }],
    images: ["https://images.unsplash.com/photo-1597857008143-134d07c8e535?w=400"],
    tags: ["毕业", "生日"],
    seasonTag: "summer",
    stock: 60,
  },
  {
    id: "prod-004",
    type: "bouquet",
    name: "纯白之约",
    description: "52朵荷兰白玫瑰搭配满天星",
    price: 599,
    originalPrice: 699,
    flowers: [{ skuId: "sku-002", quantity: 52 }],
    images: ["https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=400"],
    tags: ["婚礼", "高端"],
    seasonTag: "all",
    isHot: true,
    stock: 30,
  },
  {
    id: "prod-008",
    type: "giftbox",
    name: "永生花音乐盒",
    description: "精选永生玫瑰搭配精美音乐盒",
    price: 699,
    flowers: [{ skuId: "sku-001", quantity: 9 }],
    images: ["https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400"],
    tags: ["礼盒", "永生花"],
    seasonTag: "all",
    isHot: true,
    stock: 45,
  },
  {
    id: "prod-011",
    type: "subscription",
    name: "每周一花·基础版",
    description: "每周一束精选当季鲜花",
    price: 79,
    flowers: [{ skuId: "sku-005", quantity: 3 }],
    images: ["https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=400"],
    tags: ["订阅"],
    seasonTag: "all",
    stock: 999,
  },
];

const mockSkus: FlowerSKU[] = [
  {
    id: "sku-001",
    name: "厄瓜多尔红玫瑰",
    meaning: "热情、爱情、浪漫",
    season: ["all"],
    price: 12,
    image: "https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400",
    shelfLifeDays: 7,
    color: "红色",
  },
  {
    id: "sku-002",
    name: "荷兰白玫瑰",
    meaning: "纯洁、真诚、尊敬",
    season: ["all"],
    price: 10,
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=400",
    shelfLifeDays: 7,
    color: "白色",
  },
  {
    id: "sku-003",
    name: "肯尼亚粉玫瑰",
    meaning: "初恋、感动、爱的宣言",
    season: ["spring", "summer"],
    price: 11,
    image: "https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=400",
    shelfLifeDays: 7,
    color: "粉色",
  },
  {
    id: "sku-005",
    name: "向日葵",
    meaning: "阳光、积极、沉默的爱",
    season: ["summer", "autumn"],
    price: 8,
    image: "https://images.unsplash.com/photo-1597857008143-134d07c8e535?w=400",
    shelfLifeDays: 6,
    color: "黄色",
  },
  {
    id: "sku-008",
    name: "绣球花",
    meaning: "希望、忠贞、永恒",
    season: ["spring", "summer"],
    price: 15,
    image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=400",
    shelfLifeDays: 8,
    color: "蓝紫色",
  },
  {
    id: "sku-010",
    name: "尤加利叶",
    meaning: "恩赐、回忆",
    season: ["all"],
    price: 6,
    image: "https://images.unsplash.com/photo-1610296669228-602fa827fc1f?w=400",
    shelfLifeDays: 14,
    color: "灰绿色",
  },
];

const seasonLabels: Record<Season, string> = {
  spring: "春",
  summer: "夏",
  autumn: "秋",
  winter: "冬",
  all: "四季",
};

const productTypeLabels: Record<ProductType, string> = {
  bouquet: "花束",
  giftbox: "礼盒",
  subscription: "订阅",
};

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

function ProductStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
        active ? "bg-leaf-50 text-leaf-600" : "bg-gray-100 text-gray-500"
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", active ? "bg-leaf-500" : "bg-gray-400")} />
      {active ? "已上架" : "已下架"}
    </span>
  );
}

export default function AdminProducts() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState<AdminPage>("products");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ProductsTab>("products");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [typeFilter, setTypeFilter] = useState<ProductType | "all">("all");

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

  const filteredProducts = mockProducts.filter((p) => {
    const matchKeyword = p.name.toLowerCase().includes(searchKeyword.toLowerCase());
    const matchType = typeFilter === "all" || p.type === typeFilter;
    return matchKeyword && matchType;
  });

  const filteredSkus = mockSkus.filter((s) =>
    s.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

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
              <h1 className="text-lg md:text-xl font-serif font-bold text-gray-800">商品管理</h1>
              <p className="text-xs text-gray-400">管理商品和花材SKU</p>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-xl font-medium shadow-soft hover:shadow-hover hover:scale-[1.02] transition-all duration-300 text-sm">
            <Plus className="w-4 h-4" />
            新增{activeTab === "products" ? "商品" : "SKU"}
          </button>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="card p-2 mb-6">
            <div className="flex gap-1">
              {(["products", "skus"] as ProductsTab[]).map((tab) => {
                const isActive = activeTab === tab;
                const count = tab === "products" ? mockProducts.length : mockSkus.length;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all duration-300 text-sm",
                      isActive
                        ? "bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-soft"
                        : "text-gray-600 hover:bg-rose-50 hover:text-rose-600"
                    )}
                  >
                    {tab === "products" ? <Package className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    {tab === "products" ? "商品管理" : "SKU管理"}
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-xs",
                        isActive ? "bg-white/20 text-white" : "bg-cream-200 text-gray-600"
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card p-4 mb-6">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={activeTab === "products" ? "搜索商品名称..." : "搜索花材名称..."}
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
                />
              </div>
              {activeTab === "products" && (
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as ProductType | "all")}
                    className="px-4 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
                  >
                    <option value="all">全部类型</option>
                    <option value="bouquet">花束</option>
                    <option value="giftbox">礼盒</option>
                    <option value="subscription">订阅</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {activeTab === "products" ? (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-cream-50/50">
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        商品
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        类型
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        价格
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        库存
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        标签
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        状态
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-cream-50/50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-cream-100 flex-shrink-0">
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate max-w-[200px]">
                                {product.name}
                              </p>
                              <p className="text-xs text-gray-400 truncate max-w-[200px]">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 bg-rose-50 text-rose-600 rounded-full text-xs font-medium">
                            {productTypeLabels[product.type]}
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div>
                            <span className="text-sm font-bold text-gray-800">¥{product.price}</span>
                            {product.originalPrice && (
                              <span className="text-xs text-gray-400 line-through ml-2">
                                ¥{product.originalPrice}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              "text-sm font-medium",
                              product.stock < 30 ? "text-amber-600" : "text-gray-800"
                            )}
                          >
                            {product.stock}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1">
                            {product.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center px-2 py-0.5 bg-gold-50 text-gold-600 rounded-full text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <ProductStatusBadge active={product.stock > 0} />
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <button className="p-2 hover:bg-rose-50 rounded-lg transition-colors group">
                              <Edit2 className="w-4 h-4 text-gray-400 group-hover:text-rose-500" />
                            </button>
                            <button className="p-2 hover:bg-rose-50 rounded-lg transition-colors group">
                              {product.stock > 0 ? (
                                <EyeOff className="w-4 h-4 text-gray-400 group-hover:text-rose-500" />
                              ) : (
                                <Eye className="w-4 h-4 text-gray-400 group-hover:text-leaf-500" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-cream-50/50">
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        花材
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        花语
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        季节
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        颜色
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        单价
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        保鲜期
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {filteredSkus.map((sku) => (
                      <tr key={sku.id} className="hover:bg-cream-50/50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-cream-100 flex-shrink-0">
                              <img
                                src={sku.image}
                                alt={sku.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-800">{sku.name}</p>
                              <p className="text-xs text-gray-400">{sku.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-gray-600 max-w-[200px] line-clamp-2">
                            {sku.meaning}
                          </p>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex flex-wrap gap-1">
                            {sku.season.map((s) => (
                              <span
                                key={s}
                                className={cn(
                                  "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                                  s === "spring" && "bg-green-50 text-green-600",
                                  s === "summer" && "bg-amber-50 text-amber-600",
                                  s === "autumn" && "bg-orange-50 text-orange-600",
                                  s === "winter" && "bg-blue-50 text-blue-600",
                                  s === "all" && "bg-rose-50 text-rose-600"
                                )}
                              >
                                {seasonLabels[s]}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
                            <Tag className="w-3.5 h-3.5" />
                            {sku.color}
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="text-sm font-bold text-gray-800">¥{sku.price}</span>
                          <span className="text-xs text-gray-400">/支</span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
                            <Clock className="w-3.5 h-3.5 text-leaf-500" />
                            {sku.shelfLifeDays}天
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <button className="p-2 hover:bg-rose-50 rounded-lg transition-colors group">
                              <Edit2 className="w-4 h-4 text-gray-400 group-hover:text-rose-500" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
