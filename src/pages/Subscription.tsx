import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Check,
  Sparkles,
  Crown,
  Star,
  Truck,
  Gift,
  Flower2,
  Shield,
  ChevronRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useCartStore } from "@/store/cartStore";
import { useUserStore } from "@/store/userStore";
import { cn } from "@/lib/utils";
import type { SubscriptionPlan } from "../../shared/types";

export default function Subscription() {
  const navigate = useNavigate();
  const { getItemCount } = useCartStore();
  const { subscriptionPlans, fetchSubscriptionPlans, isLoading } = useUserStore();

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [frequency, setFrequency] = useState<"weekly" | "biweekly">("weekly");

  useEffect(() => {
    fetchSubscriptionPlans();
  }, [fetchSubscriptionPlans]);

  const plans: SubscriptionPlan[] =
    subscriptionPlans.length > 0
      ? subscriptionPlans
      : [
          {
            id: "sub-001",
            name: "花间轻语·月度",
            description:
              "每月4束精选当季鲜花，每周一束，顺丰冷链配送，开启花样生活",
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
            image:
              "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=800",
          },
          {
            id: "sub-002",
            name: "繁花似锦·季度",
            description:
              "12周鲜花订阅，双周配送一次，每次一束精心搭配，季度惊喜不间断",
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
            image:
              "https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=800",
          },
          {
            id: "sub-003",
            name: "花开半夏·年度",
            description:
              "全年鲜花订阅计划，每月两束，尊享顶级花材与专属花艺师服务",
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
            image:
              "https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=800",
          },
        ];

  const filteredPlans = plans.filter((p) => p.frequency === frequency);

  const handleSubscribe = (plan: SubscriptionPlan) => {
    setSelectedPlanId(plan.id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Navbar cartItemCount={getItemCount()} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-cream-50 to-leaf-50">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-rose-200 blur-3xl animate-float" />
            <div
              className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-leaf-200 blur-3xl animate-float"
              style={{ animationDelay: "1s" }}
            />
          </div>

          <div className="relative container mx-auto px-4 py-16 md:py-24 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/70 backdrop-blur-sm rounded-full mb-6 animate-fade-in">
              <Sparkles className="w-4 h-4 text-gold-500" />
              <span className="text-sm font-medium text-gray-700">
                订阅周花 · 开启花样生活
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-serif font-bold text-gray-800 mb-6 leading-tight animate-slide-up stagger-1">
              每周一束鲜花
              <br />
              <span className="bg-gradient-to-r from-rose-500 via-gold-500 to-leaf-500 bg-clip-text text-transparent">
                让生活充满芬芳
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed animate-slide-up stagger-2">
              精选当季优质花材，由资深花艺师匠心搭配，每周为您送上一束惊喜。
              订阅即享专属优惠，让鲜花成为生活的日常。
            </p>

            <div className="flex flex-wrap justify-center gap-6 animate-slide-up stagger-3">
              {[
                {
                  icon: Truck,
                  title: "顺丰冷链",
                  desc: "全程冷链配送",
                  color: "text-rose-500",
                  bg: "bg-rose-50",
                },
                {
                  icon: Flower2,
                  title: "当季精选",
                  desc: "每周新鲜花材",
                  color: "text-leaf-500",
                  bg: "bg-leaf-50",
                },
                {
                  icon: Gift,
                  title: "专属好礼",
                  desc: "订阅即送花器",
                  color: "text-gold-500",
                  bg: "bg-gold-50",
                },
                {
                  icon: Shield,
                  title: "品质保证",
                  desc: "不新鲜包退换",
                  color: "text-purple-500",
                  bg: "bg-purple-50",
                },
              ].map((item, idx) => {
                const ItemIcon = item.icon;
                return (
                  <div
                    key={item.title}
                    style={{ animationDelay: `${idx * 0.1}s` }}
                    className="flex items-center gap-3 px-5 py-3 bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft"
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        item.bg
                      )}
                    >
                      <ItemIcon className={cn("w-5 h-5", item.color)} />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-800 text-sm">
                        {item.title}
                      </p>
                      <p className="text-xs text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-12 md:py-16">
          <div className="card p-4 md:p-6 mb-12 mx-auto max-w-md animate-fade-in">
            <div className="flex gap-2">
              {(["weekly", "biweekly"] as const).map((freq) => {
                const isActive = frequency === freq;
                return (
                  <button
                    key={freq}
                    onClick={() => setFrequency(freq)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all duration-300",
                      isActive
                        ? "bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-soft"
                        : "text-gray-600 hover:bg-cream-100"
                    )}
                  >
                    <Calendar className="w-4 h-4" />
                    {freq === "weekly" ? "每周配送" : "双周配送"}
                  </button>
                );
              })}
            </div>
          </div>

          {isLoading ? (
            <div className="py-20">
              <LoadingSpinner size="lg" label="加载订阅计划..." />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPlans.map((plan, index) => {
                const isSelected = selectedPlanId === plan.id;
                const isPopular = plan.discountPercent >= 20;
                const PlanIcon =
                  plan.durationWeeks <= 4
                    ? Star
                    : plan.durationWeeks <= 12
                    ? Sparkles
                    : Crown;

                return (
                  <div
                    key={plan.id}
                    style={{ animationDelay: `${index * 0.1}s` }}
                    className={cn(
                      "relative card overflow-hidden animate-slide-up transition-all duration-500",
                      isSelected
                        ? "ring-2 ring-rose-400 shadow-hover scale-[1.02]"
                        : "hover:shadow-hover hover:-translate-y-1"
                    )}
                  >
                    {isPopular && (
                      <div className="absolute top-4 right-4 z-10">
                        <span className="badge bg-gradient-to-r from-gold-400 to-gold-500 text-white shadow-soft">
                          <Crown className="w-3 h-3 mr-1" />
                          最受欢迎
                        </span>
                      </div>
                    )}

                    <div className="aspect-[4/3] overflow-hidden bg-cream-100">
                      <img
                        src={plan.image}
                        alt={plan.name}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                      />
                    </div>

                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-3">
                        <div
                          className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center",
                            plan.durationWeeks <= 4
                              ? "bg-rose-50"
                              : plan.durationWeeks <= 12
                              ? "bg-leaf-50"
                              : "bg-gold-50"
                          )}
                        >
                          <PlanIcon
                            className={cn(
                              "w-5 h-5",
                              plan.durationWeeks <= 4
                                ? "text-rose-500"
                                : plan.durationWeeks <= 12
                                ? "text-leaf-500"
                                : "text-gold-500"
                            )}
                          />
                        </div>
                        <h3 className="text-xl font-serif font-bold text-gray-800">
                          {plan.name}
                        </h3>
                      </div>

                      <p className="text-sm text-gray-500 mb-5 leading-relaxed line-clamp-2">
                        {plan.description}
                      </p>

                      <div className="space-y-2.5 mb-6">
                        {plan.benefits.map((benefit) => (
                          <div
                            key={benefit}
                            className="flex items-center gap-2 text-sm text-gray-600"
                          >
                            <div className="w-5 h-5 rounded-full bg-leaf-50 flex items-center justify-center flex-shrink-0">
                              <Check className="w-3 h-3 text-leaf-600" />
                            </div>
                            {benefit}
                          </div>
                        ))}
                      </div>

                      <div className="flex items-end justify-between mb-5">
                        <div>
                          <span className="text-sm text-gray-400">每次仅需</span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-bold text-rose-600">
                              ¥{plan.pricePerDelivery}
                            </span>
                            <span className="text-sm text-gray-400">/次</span>
                          </div>
                        </div>
                        {plan.discountPercent > 0 && (
                          <div className="text-right">
                            <span className="text-sm text-gray-400 line-through">
                              ¥
                              {Math.round(
                                plan.totalPrice / (1 - plan.discountPercent / 100)
                              )}
                            </span>
                            <span className="block text-sm font-medium text-leaf-600">
                              省 {plan.discountPercent}%
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleSubscribe(plan)}
                        className={cn(
                          "w-full py-3.5 rounded-full font-semibold transition-all duration-300 flex items-center justify-center gap-2",
                          isSelected
                            ? "bg-gradient-to-r from-leaf-400 to-leaf-500 text-white shadow-soft"
                            : "bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]"
                        )}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-5 h-5" />
                            已选择此方案
                          </>
                        ) : (
                          <>
                            立即订阅
                            <ChevronRight className="w-5 h-5" />
                          </>
                        )}
                      </button>

                      {isSelected && (
                        <button
                          onClick={() => navigate("/checkout")}
                          className="w-full mt-3 py-3 bg-white border-2 border-rose-400 text-rose-600 rounded-full font-medium hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
                        >
                          去结算
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="container mx-auto px-4 pb-16">
          <div className="card p-8 md:p-12 bg-gradient-to-br from-rose-50 via-cream-50 to-leaf-50">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-gray-800 text-center mb-10">
              订阅须知
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: "配送时间",
                  desc: "每周三/周六配送，可自由选择",
                },
                {
                  title: "灵活调整",
                  desc: "可随时暂停、调整配送地址",
                },
                {
                  title: "售后保障",
                  desc: "鲜花不新鲜，24小时内包退换",
                },
                {
                  title: "专属客服",
                  desc: "VIP客服1对1，随时解答疑问",
                },
              ].map((item) => (
                <div key={item.title} className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-white shadow-soft flex items-center justify-center">
                    <Flower2 className="w-6 h-6 text-rose-500" />
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-1">
                    {item.title}
                  </h4>
                  <p className="text-sm text-gray-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
