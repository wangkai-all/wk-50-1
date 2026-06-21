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
  Search,
  Menu,
  X,
  Flower,
  Edit2,
  Trash2,
  ChevronRight,
  Check,
  Bell,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SubstitutionRule, FlowerSKU } from "../../shared/types";

type AdminPage = "dashboard" | "products" | "inventory" | "orders" | "substitution" | "subscription";

const menuItems: { key: AdminPage; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "数据看板", icon: LayoutDashboard },
  { key: "products", label: "商品管理", icon: Package },
  { key: "inventory", label: "库存管理", icon: Warehouse },
  { key: "orders", label: "订单监控", icon: ClipboardList },
  { key: "substitution", label: "Substitution规则", icon: RefreshCw },
  { key: "subscription", label: "订阅计费", icon: CreditCard },
];

const mockSkus: FlowerSKU[] = [
  { id: "sku-001", name: "厄瓜多尔红玫瑰", meaning: "热情", season: ["all"], price: 12, image: "", shelfLifeDays: 7, color: "红色" },
  { id: "sku-002", name: "荷兰白玫瑰", meaning: "纯洁", season: ["all"], price: 10, image: "", shelfLifeDays: 7, color: "白色" },
  { id: "sku-003", name: "肯尼亚粉玫瑰", meaning: "初恋", season: ["spring", "summer"], price: 11, image: "", shelfLifeDays: 7, color: "粉色" },
  { id: "sku-004", name: "香槟玫瑰", meaning: "优雅", season: ["all"], price: 13, image: "", shelfLifeDays: 8, color: "香槟色" },
  { id: "sku-005", name: "向日葵", meaning: "阳光", season: ["summer", "autumn"], price: 8, image: "", shelfLifeDays: 6, color: "黄色" },
  { id: "sku-007", name: "洋桔梗", meaning: "真诚", season: ["spring", "summer"], price: 9, image: "", shelfLifeDays: 9, color: "紫色" },
  { id: "sku-008", name: "绣球花", meaning: "希望", season: ["spring", "summer"], price: 15, image: "", shelfLifeDays: 8, color: "蓝紫色" },
  { id: "sku-009", name: "郁金香", meaning: "博爱", season: ["spring"], price: 10, image: "", shelfLifeDays: 6, color: "多色" },
  { id: "sku-006", name: "满天星", meaning: "思念", season: ["all"], price: 5, image: "", shelfLifeDays: 10, color: "白色" },
];

const mockRules: SubstitutionRule[] = [
  {
    id: "rule-001",
    originalSkuId: "sku-001",
    originalSkuName: "厄瓜多尔红玫瑰",
    substituteSkuIds: ["sku-004", "sku-002"],
    autoConfirm: false,
    notifyUser: true,
    priceAdjustment: 0,
  },
  {
    id: "rule-002",
    originalSkuId: "sku-003",
    originalSkuName: "肯尼亚粉玫瑰",
    substituteSkuIds: ["sku-002", "sku-004"],
    autoConfirm: true,
    notifyUser: true,
    priceAdjustment: -2,
  },
  {
    id: "rule-003",
    originalSkuId: "sku-005",
    originalSkuName: "向日葵",
    substituteSkuIds: ["sku-009"],
    autoConfirm: true,
    notifyUser: false,
    priceAdjustment: 0,
  },
  {
    id: "rule-004",
    originalSkuId: "sku-008",
    originalSkuName: "绣球花",
    substituteSkuIds: ["sku-007", "sku-006"],
    autoConfirm: false,
    notifyUser: true,
    priceAdjustment: 5,
  },
  {
    id: "rule-005",
    originalSkuId: "sku-009",
    originalSkuName: "郁金香",
    substituteSkuIds: ["sku-003", "sku-002"],
    autoConfirm: true,
    notifyUser: true,
    priceAdjustment: 0,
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

interface RuleModalProps {
  rule?: SubstitutionRule | null;
  onClose: () => void;
  onSave: (rule: Partial<SubstitutionRule>) => void;
}

function RuleModal({ rule, onClose, onSave }: RuleModalProps) {
  const [originalSkuId, setOriginalSkuId] = useState(rule?.originalSkuId || "");
  const [substituteSkuIds, setSubstituteSkuIds] = useState<string[]>(rule?.substituteSkuIds || []);
  const [autoConfirm, setAutoConfirm] = useState(rule?.autoConfirm ?? false);
  const [notifyUser, setNotifyUser] = useState(rule?.notifyUser ?? true);
  const [priceAdjustment, setPriceAdjustment] = useState(rule?.priceAdjustment ?? 0);

  const toggleSubstitute = (skuId: string) => {
    setSubstituteSkuIds((prev) =>
      prev.includes(skuId) ? prev.filter((id) => id !== skuId) : [...prev, skuId]
    );
  };

  const handleSave = () => {
    onSave({
      originalSkuId,
      originalSkuName: mockSkus.find((s) => s.id === originalSkuId)?.name || "",
      substituteSkuIds,
      autoConfirm,
      notifyUser,
      priceAdjustment,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in">
        <div className="p-5 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
              <RefreshCw className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-gray-800">
                {rule ? "编辑规则" : "新增规则"}
              </h3>
              <p className="text-xs text-gray-500">设置花材缺货时的替代方案</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-cream-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              原花材 <span className="text-rose-500">*</span>
            </label>
            <select
              value={originalSkuId}
              onChange={(e) => setOriginalSkuId(e.target.value)}
              className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
            >
              <option value="">请选择花材</option>
              {mockSkus.map((sku) => (
                <option key={sku.id} value={sku.id}>
                  {sku.name} - ¥{sku.price}/支
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              替代花材 <span className="text-rose-500">*</span>
              <span className="text-xs text-gray-400 ml-2">可多选，按优先级排序</span>
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto p-3 bg-cream-50 rounded-xl border border-cream-200">
              {mockSkus
                .filter((s) => s.id !== originalSkuId)
                .map((sku) => {
                  const isSelected = substituteSkuIds.includes(sku.id);
                  return (
                    <button
                      key={sku.id}
                      type="button"
                      onClick={() => toggleSubstitute(sku.id)}
                      className={cn(
                        "w-full flex items-center justify-between p-3 rounded-xl transition-all",
                        isSelected
                          ? "bg-rose-50 border-2 border-rose-300"
                          : "bg-white border border-cream-200 hover:border-rose-200"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                            isSelected
                              ? "bg-rose-500 border-rose-500"
                              : "border-gray-300"
                          )}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-medium text-gray-800">{sku.name}</p>
                          <p className="text-xs text-gray-400">{sku.color} · 保鲜{sku.shelfLifeDays}天</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-rose-600">¥{sku.price}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              价格调整（元）
            </label>
            <input
              type="number"
              value={priceAdjustment}
              onChange={(e) => setPriceAdjustment(Number(e.target.value))}
              placeholder="正数加价，负数减价，0为不变"
              className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
            />
            <p className="text-xs text-gray-400 mt-1">正数为加价，负数为减价，0 为价格不变</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setAutoConfirm(!autoConfirm)}
              className={cn(
                "flex items-center justify-between p-4 rounded-xl border-2 transition-all",
                autoConfirm
                  ? "bg-leaf-50 border-leaf-300"
                  : "bg-white border-cream-200 hover:border-leaf-200"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                    autoConfirm
                      ? "bg-leaf-500 border-leaf-500"
                      : "border-gray-300"
                  )}
                >
                  {autoConfirm && <Check className="w-3 h-3 text-white" />}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-800">自动确认</p>
                  <p className="text-xs text-gray-400">无需用户确认</p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setNotifyUser(!notifyUser)}
              className={cn(
                "flex items-center justify-between p-4 rounded-xl border-2 transition-all",
                notifyUser
                  ? "bg-gold-50 border-gold-300"
                  : "bg-white border-cream-200 hover:border-gold-200"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                    notifyUser
                      ? "bg-gold-500 border-gold-500"
                      : "border-gray-300"
                  )}
                >
                  {notifyUser && <Check className="w-3 h-3 text-white" />}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-800">通知用户</p>
                  <p className="text-xs text-gray-400">发送替换提醒</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="p-5 border-t border-cream-100 flex gap-3 sticky bottom-0 bg-white">
          <button onClick={onClose} className="flex-1 btn-secondary text-sm py-2.5">
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={!originalSkuId || substituteSkuIds.length === 0}
            className="flex-1 btn-primary text-sm py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            保存规则
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminSubstitution() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState<AdminPage>("substitution");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState<SubstitutionRule | null>(null);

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

  const filteredRules = mockRules.filter((rule) =>
    rule.originalSkuName.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  const handleOpenModal = (rule?: SubstitutionRule) => {
    setEditingRule(rule || null);
    setShowModal(true);
  };

  const handleSaveRule = (_: Partial<SubstitutionRule>) => {
    setShowModal(false);
    setEditingRule(null);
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
              <h1 className="text-lg md:text-xl font-serif font-bold text-gray-800">
                Substitution规则
              </h1>
              <p className="text-xs text-gray-400">管理花材缺货时的替代方案规则</p>
            </div>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-xl font-medium shadow-soft hover:shadow-hover hover:scale-[1.02] transition-all duration-300 text-sm"
          >
            <Plus className="w-4 h-4" />
            新增规则
          </button>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="card p-5 animate-slide-up">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
                  <RefreshCw className="w-5 h-5 text-rose-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">{mockRules.length}</p>
              <p className="text-xs text-gray-500 mt-0.5">总规则数</p>
            </div>

            <div className="card p-5 animate-slide-up stagger-1">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-leaf-50 flex items-center justify-center">
                  <Check className="w-5 h-5 text-leaf-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {mockRules.filter((r) => r.autoConfirm).length}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">自动确认规则</p>
            </div>

            <div className="card p-5 animate-slide-up stagger-2">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-gold-50 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-gold-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {mockRules.filter((r) => r.notifyUser).length}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">通知用户规则</p>
            </div>
          </div>

          <div className="card p-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索原花材名称..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="grid gap-4">
            {filteredRules.map((rule) => (
              <div key={rule.id} className="card p-5 hover:shadow-hover transition-all duration-300">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center">
                        <Flower className="w-6 h-6 text-rose-500" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">{rule.originalSkuName}</p>
                        <p className="text-xs text-gray-400">规则ID：{rule.id}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <span className="text-xs text-gray-500">替代方案：</span>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
                      {rule.substituteSkuIds.map((skuId, idx) => {
                        const sku = mockSkus.find((s) => s.id === skuId);
                        return (
                          <span key={skuId} className="flex items-center gap-1">
                            <span className="inline-flex items-center px-2.5 py-1 bg-leaf-50 text-leaf-600 rounded-full text-xs font-medium">
                              {idx + 1}. {sku?.name || skuId}
                            </span>
                            {idx < rule.substituteSkuIds.length - 1 && (
                              <ChevronRight className="w-3 h-3 text-gray-300" />
                            )}
                          </span>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      {rule.autoConfirm && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-leaf-50 text-leaf-600 rounded-full text-xs font-medium">
                          <Check className="w-3 h-3" />
                          自动确认
                        </span>
                      )}
                      {rule.notifyUser && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gold-50 text-gold-600 rounded-full text-xs font-medium">
                          <Bell className="w-3 h-3" />
                          通知用户
                        </span>
                      )}
                      {rule.priceAdjustment !== 0 && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium",
                            rule.priceAdjustment > 0
                              ? "bg-rose-50 text-rose-600"
                              : "bg-leaf-50 text-leaf-600"
                          )}
                        >
                          {rule.priceAdjustment > 0 ? "+" : ""}¥{rule.priceAdjustment}
                        </span>
                      )}
                      {rule.priceAdjustment === 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-50 text-gray-500 rounded-full text-xs font-medium">
                          价格不变
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 md:flex-col">
                    <button
                      onClick={() => handleOpenModal(rule)}
                      className="p-2.5 hover:bg-rose-50 rounded-xl transition-colors group"
                      title="编辑"
                    >
                      <Edit2 className="w-4 h-4 text-gray-400 group-hover:text-rose-500" />
                    </button>
                    <button
                      className="p-2.5 hover:bg-rose-50 rounded-xl transition-colors group"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-rose-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredRules.length === 0 && (
              <div className="card p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-cream-100 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500">没有找到匹配的规则</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {showModal && (
        <RuleModal
          rule={editingRule}
          onClose={() => {
            setShowModal(false);
            setEditingRule(null);
          }}
          onSave={handleSaveRule}
        />
      )}
    </div>
  );
}
