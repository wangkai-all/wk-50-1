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
  Check,
  Calendar,
  Sparkles,
  Crown,
  DollarSign,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SubscriptionPlan } from "../../shared/types";

type AdminPage = "dashboard" | "products" | "inventory" | "orders" | "substitution" | "subscription";

const menuItems: { key: AdminPage; label: string; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", label: "数据看板", icon: LayoutDashboard },
  { key: "products", label: "商品管理", icon: Package },
  { key: "inventory", label: "库存管理", icon: Warehouse },
  { key: "orders", label: "订单监控", icon: ClipboardList },
  { key: "substitution", label: "Substitution规则", icon: RefreshCw },
  { key: "subscription", label: "订阅计费", icon: CreditCard },
];

const mockPlans: SubscriptionPlan[] = [
  {
    id: "sub-001",
    name: "花间轻语·月度",
    description: "每月4束精选当季鲜花，每周一束，顺丰冷链配送，开启花样生活",
    frequency: "weekly",
    durationWeeks: 4,
    pricePerDelivery: 99,
    totalPrice: 396,
    discountPercent: 10,
    benefits: [
      "每周一束精选鲜花",
      "顺丰冷链配送",
      "花艺师专属搭配",
      "附赠养护卡",
    ],
    image: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=400",
  },
  {
    id: "sub-002",
    name: "繁花似锦·季度",
    description: "12周鲜花订阅，双周配送一次，每次一束精心搭配，季度惊喜不间断",
    frequency: "biweekly",
    durationWeeks: 12,
    pricePerDelivery: 129,
    totalPrice: 774,
    discountPercent: 15,
    benefits: [
      "共6次配送",
      "升级进口花材",
      "专属花器赠送",
      "VIP客服1对1",
      "生日额外赠花",
    ],
    image: "https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400",
  },
  {
    id: "sub-003",
    name: "花开半夏·年度",
    description: "全年鲜花订阅计划，每月两束，尊享顶级花材与专属花艺师服务",
    frequency: "biweekly",
    durationWeeks: 52,
    pricePerDelivery: 199,
    totalPrice: 5174,
    discountPercent: 25,
    benefits: [
      "共26次配送",
      "全球顶级花材",
      "首席花艺师定制",
      "限量花盒优先购",
      "全年节日免配送费",
      "专属花艺课程",
      "会员日双倍积分",
    ],
    image: "https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=400",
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

interface PlanModalProps {
  plan?: SubscriptionPlan | null;
  onClose: () => void;
  onSave: (plan: Partial<SubscriptionPlan>) => void;
}

function PlanModal({ plan, onClose, onSave }: PlanModalProps) {
  const [name, setName] = useState(plan?.name || "");
  const [description, setDescription] = useState(plan?.description || "");
  const [frequency, setFrequency] = useState<"weekly" | "biweekly">(plan?.frequency || "weekly");
  const [durationWeeks, setDurationWeeks] = useState(plan?.durationWeeks || 4);
  const [pricePerDelivery, setPricePerDelivery] = useState(plan?.pricePerDelivery || 99);
  const [discountPercent, setDiscountPercent] = useState(plan?.discountPercent || 0);
  const [benefits, setBenefits] = useState<string[]>(plan?.benefits || [""]);
  const [newBenefit, setNewBenefit] = useState("");

  const totalDeliveries = frequency === "weekly" ? durationWeeks : Math.floor(durationWeeks / 2);
  const originalPrice = pricePerDelivery * totalDeliveries;
  const totalPrice = Math.round(originalPrice * (1 - discountPercent / 100));

  const addBenefit = () => {
    if (newBenefit.trim()) {
      setBenefits([...benefits, newBenefit.trim()]);
      setNewBenefit("");
    }
  };

  const removeBenefit = (index: number) => {
    setBenefits(benefits.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave({
      name,
      description,
      frequency,
      durationWeeks,
      pricePerDelivery,
      totalPrice,
      discountPercent,
      benefits: benefits.filter((b) => b.trim()),
      image: plan?.image || "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=400",
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
        <div className="p-5 border-b border-cream-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-50 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-gold-500" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-gray-800">
                {plan ? "编辑订阅计划" : "新增订阅计划"}
              </h3>
              <p className="text-xs text-gray-500">配置鲜花订阅套餐</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-cream-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                计划名称 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="如：花间轻语·月度"
                className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                计划描述
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="简要描述订阅计划的特点"
                rows={2}
                className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                配送频率
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as "weekly" | "biweekly")}
                className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
              >
                <option value="weekly">每周配送</option>
                <option value="biweekly">双周配送</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                订阅周期（周）
              </label>
              <input
                type="number"
                value={durationWeeks}
                onChange={(e) => setDurationWeeks(Number(e.target.value))}
                min={1}
                className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                每次配送价格（元）
              </label>
              <input
                type="number"
                value={pricePerDelivery}
                onChange={(e) => setPricePerDelivery(Number(e.target.value))}
                min={0}
                className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                折扣（%）
              </label>
              <input
                type="number"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                min={0}
                max={100}
                className="w-full px-4 py-3 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="p-4 bg-gradient-to-r from-rose-50 to-gold-50 rounded-2xl border border-rose-100">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-gray-500 mb-1">配送次数</p>
                <p className="text-lg font-bold text-gray-800">{totalDeliveries} 次</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">原价</p>
                <p className="text-lg font-bold text-gray-400 line-through">¥{originalPrice}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">订阅价</p>
                <p className="text-lg font-bold text-rose-600">¥{totalPrice}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              专属权益
            </label>
            <div className="space-y-2 mb-3">
              {benefits.map((benefit, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-leaf-50 border border-leaf-200 rounded-xl">
                    <Check className="w-4 h-4 text-leaf-500 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{benefit}</span>
                  </div>
                  <button
                    onClick={() => removeBenefit(idx)}
                    className="p-2 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-400 hover:text-rose-500" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newBenefit}
                onChange={(e) => setNewBenefit(e.target.value)}
                placeholder="添加一项权益..."
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addBenefit())}
                className="flex-1 px-4 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
              />
              <button
                onClick={addBenefit}
                className="px-4 py-2.5 bg-rose-500 text-white rounded-xl text-sm font-medium hover:bg-rose-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-cream-100 flex gap-3 sticky bottom-0 bg-white">
          <button onClick={onClose} className="flex-1 btn-secondary text-sm py-2.5">
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={!name}
            className="flex-1 btn-primary text-sm py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            保存计划
          </button>
        </div>
      </div>
    </div>
  );
}

const planIcons = {
  "sub-001": Sparkles,
  "sub-002": Calendar,
  "sub-003": Crown,
};

export default function AdminSubscription() {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState<AdminPage>("subscription");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);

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

  const filteredPlans = mockPlans.filter((plan) =>
    plan.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  const handleOpenModal = (plan?: SubscriptionPlan) => {
    setEditingPlan(plan || null);
    setShowModal(true);
  };

  const handleSavePlan = (_: Partial<SubscriptionPlan>) => {
    setShowModal(false);
    setEditingPlan(null);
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
              <h1 className="text-lg md:text-xl font-serif font-bold text-gray-800">订阅计费</h1>
              <p className="text-xs text-gray-400">管理鲜花订阅计划和定价</p>
            </div>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-xl font-medium shadow-soft hover:shadow-hover hover:scale-[1.02] transition-all duration-300 text-sm"
          >
            <Plus className="w-4 h-4" />
            新增计划
          </button>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
            <div className="card p-5 animate-slide-up">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-rose-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">{mockPlans.length}</p>
              <p className="text-xs text-gray-500 mt-0.5">订阅计划</p>
            </div>

            <div className="card p-5 animate-slide-up stagger-1">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-leaf-50 flex items-center justify-center">
                  <Users className="w-5 h-5 text-leaf-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">1,248</p>
              <p className="text-xs text-gray-500 mt-0.5">活跃订阅用户</p>
            </div>

            <div className="card p-5 animate-slide-up stagger-2">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-gold-50 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-gold-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">¥58.6k</p>
              <p className="text-xs text-gray-500 mt-0.5">本月订阅收入</p>
            </div>

            <div className="card p-5 animate-slide-up stagger-3">
              <div className="flex items-center justify-between mb-2">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-indigo-500" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">86%</p>
              <p className="text-xs text-gray-500 mt-0.5">续费率</p>
            </div>
          </div>

          <div className="card p-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索订阅计划名称..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-cream-50 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredPlans.map((plan, idx) => {
              const IconComponent = planIcons[plan.id as keyof typeof planIcons] || Sparkles;
              const isPopular = idx === 1;

              return (
                <div
                  key={plan.id}
                  className={cn(
                    "card overflow-hidden hover:shadow-hover hover:-translate-y-1 transition-all duration-300 relative",
                    isPopular && "ring-2 ring-gold-400"
                  )}
                >
                  {isPopular && (
                    <div className="absolute top-4 right-4 z-10">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-gold-400 to-gold-500 text-white rounded-full text-xs font-bold shadow-soft">
                        <Crown className="w-3 h-3" />
                        热门
                      </span>
                    </div>
                  )}

                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={plan.image}
                      alt={plan.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <IconComponent className="w-4 h-4 text-white" />
                        </div>
                        <h3 className="text-lg font-serif font-bold text-white">{plan.name}</h3>
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2">{plan.description}</p>

                    <div className="flex items-end gap-2 mb-4">
                      <span className="text-3xl font-bold text-rose-600">¥{plan.totalPrice}</span>
                      <span className="text-sm text-gray-400 line-through mb-1">
                        ¥{Math.round(plan.totalPrice / (1 - plan.discountPercent / 100))}
                      </span>
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-600 rounded-full text-xs font-medium mb-1">
                        省{plan.discountPercent}%
                      </span>
                    </div>

                    <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {plan.frequency === "weekly" ? "每周" : "双周"}配送
                      </span>
                      <span>
                        共 {plan.frequency === "weekly" ? plan.durationWeeks : Math.floor(plan.durationWeeks / 2)} 次
                      </span>
                      <span>¥{plan.pricePerDelivery}/次</span>
                    </div>

                    <div className="space-y-2 mb-5">
                      {plan.benefits.slice(0, 4).map((benefit, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                          <Check className="w-4 h-4 text-leaf-500 flex-shrink-0" />
                          <span className="line-clamp-1">{benefit}</span>
                        </div>
                      ))}
                      {plan.benefits.length > 4 && (
                        <p className="text-xs text-gray-400 pl-6">还有 {plan.benefits.length - 4} 项权益...</p>
                      )}
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-cream-100">
                      <button
                        onClick={() => handleOpenModal(plan)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-cream-50 text-gray-600 rounded-xl text-sm font-medium hover:bg-cream-100 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                        编辑
                      </button>
                      <button className="p-2.5 bg-cream-50 text-gray-400 rounded-xl hover:bg-rose-50 hover:text-rose-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {showModal && (
        <PlanModal
          plan={editingPlan}
          onClose={() => {
            setShowModal(false);
            setEditingPlan(null);
          }}
          onSave={handleSavePlan}
        />
      )}
    </div>
  );
}
