import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  FileText,
  CreditCard,
  Tag,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DeliverySlotPicker from "@/components/DeliverySlotPicker";
import EmptyState from "@/components/EmptyState";
import { useCartStore } from "@/store/cartStore";
import { cn } from "@/lib/utils";
import { deliverySlotsApi } from "@/api/endpoints";
import type { DeliverySlot, GreetingCard } from "../../shared/types";

export default function Cart() {
  const navigate = useNavigate();
  const {
    items,
    removeItem,
    updateQuantity,
    updateItemOptions,
    getSubtotal,
    getTotal,
    getItemCount,
    setSelectedSlot,
    selectedSlotId,
  } = useCartStore();

  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [cardStyles, setCardStyles] = useState<Record<string, GreetingCard["style"]>>({});
  const [cardContents, setCardContents] = useState<Record<string, string>>({});
  const [isAnonymousMap, setIsAnonymousMap] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadSlots = async () => {
      try {
        const result = await deliverySlotsApi.list();
        setSlots(result);
      } catch (error) {
        console.error("加载配送时段失败:", error);
      }
    };
    loadSlots();
  }, []);

  const subtotal = getSubtotal();
  const total = getTotal();
  const deliveryFee = subtotal > 200 ? 0 : 20;
  const finalTotal = total + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-cream-50">
        <Navbar cartItemCount={getItemCount()} />
        <main className="flex-1 container mx-auto px-4 py-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-gray-500 hover:text-rose-600 transition-colors mb-6"
          >
            <ChevronLeft className="w-5 h-5" />
            继续购物
          </button>
          <EmptyState
            type="cart"
            actionLabel="去选购"
            onAction={() => navigate("/")}
          />
        </main>
        <Footer />
      </div>
    );
  }

  const handleQuantityChange = (productId: string, quantity: number) => {
    updateQuantity(productId, quantity);
  };

  const handleToggleEdit = (productId: string) => {
    if (editingItemId === productId) {
      const item = items.find((i) => i.productId === productId);
      if (item) {
        const greetingCard: GreetingCard | undefined = cardContents[productId]
          ? {
              style: cardStyles[productId] || item.greetingCard?.style || "classic",
              content: cardContents[productId],
            }
          : undefined;
        updateItemOptions(productId, {
          greetingCard,
          isAnonymous: isAnonymousMap[productId] ?? item.isAnonymous,
          message: messages[productId] ?? item.message,
        });
      }
      setEditingItemId(null);
    } else {
      const item = items.find((i) => i.productId === productId);
      if (item) {
        setCardStyles((prev) => ({
          ...prev,
          [productId]: item.greetingCard?.style || "classic",
        }));
        setCardContents((prev) => ({
          ...prev,
          [productId]: item.greetingCard?.content || "",
        }));
        setIsAnonymousMap((prev) => ({
          ...prev,
          [productId]: item.isAnonymous,
        }));
        setMessages((prev) => ({ ...prev, [productId]: item.message || "" }));
      }
      setEditingItemId(productId);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Navbar cartItemCount={getItemCount()} />

      <main className="flex-1 container mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-500 hover:text-rose-600 transition-colors mb-6"
        >
          <ChevronLeft className="w-5 h-5" />
          继续购物
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center shadow-soft">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-800">
              购物车
            </h1>
            <p className="text-gray-500">
              共 {getItemCount()} 件商品
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => (
              <div
                key={item.productId}
                style={{ animationDelay: `${index * 0.1}s` }}
                className="card p-5 animate-slide-up"
              >
                <div className="flex gap-4">
                  <div
                    className="w-28 h-28 rounded-2xl overflow-hidden cursor-pointer flex-shrink-0 bg-cream-100"
                    onClick={() => navigate(`/products/${item.productId}`)}
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div
                        className="cursor-pointer"
                        onClick={() => navigate(`/products/${item.productId}`)}
                      >
                        <h3 className="font-serif font-semibold text-gray-800 text-lg mb-1 hover:text-rose-600 transition-colors line-clamp-1">
                          {item.product.name}
                        </h3>
                        <p className="text-sm text-gray-500 line-clamp-1">
                          {item.product.description}
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="p-2 rounded-full text-gray-400 hover:bg-rose-50 hover:text-rose-600 transition-colors flex-shrink-0"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center bg-cream-50 rounded-full overflow-hidden border border-cream-200">
                          <button
                            onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                            className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-semibold text-gray-800">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                            className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xl font-bold text-rose-600">
                          ¥{item.product.price * item.quantity}
                        </p>
                        <p className="text-xs text-gray-400">
                          ¥{item.product.price} × {item.quantity}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {(item.greetingCard || item.message || editingItemId === item.productId) && (
                  <div className="mt-4 pt-4 border-t border-cream-100">
                    {editingItemId === item.productId ? (
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-2">贺卡样式</p>
                          <div className="flex gap-2">
                            {(["classic", "modern", "minimal"] as const).map((style) => (
                              <button
                                key={style}
                                onClick={() => setCardStyles((prev) => ({ ...prev, [item.productId]: style }))}
                                className={cn(
                                  "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                                  (cardStyles[item.productId] || "classic") === style
                                    ? "bg-rose-500 text-white shadow-soft"
                                    : "bg-cream-50 text-gray-600 hover:bg-cream-100"
                                )}
                              >
                                {style === "classic" && "经典"}
                                {style === "modern" && "现代"}
                                {style === "minimal" && "简约"}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-2">贺卡内容</p>
                          <textarea
                            value={cardContents[item.productId] || ""}
                            onChange={(e) => setCardContents((prev) => ({ ...prev, [item.productId]: e.target.value }))}
                            placeholder="写下您想对TA说的话..."
                            className="input-field min-h-[70px] resize-none"
                            maxLength={200}
                          />
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isAnonymousMap[item.productId] ?? false}
                            onChange={(e) => setIsAnonymousMap((prev) => ({ ...prev, [item.productId]: e.target.checked }))}
                            className="w-4 h-4 rounded border-gray-300 text-rose-500 focus:ring-rose-300"
                          />
                          <span className="text-sm text-gray-600">匿名送花</span>
                        </label>

                        <div>
                          <p className="text-sm text-gray-600 mb-2">附言</p>
                          <input
                            type="text"
                            value={messages[item.productId] || ""}
                            onChange={(e) => setMessages((prev) => ({ ...prev, [item.productId]: e.target.value }))}
                            placeholder="给配送人员的备注..."
                            className="input-field"
                            maxLength={100}
                          />
                        </div>

                        <button
                          onClick={() => handleToggleEdit(item.productId)}
                          className="px-5 py-2 bg-gradient-to-r from-leaf-400 to-leaf-500 text-white rounded-full text-sm font-medium hover:shadow-soft transition-all"
                        >
                          保存修改
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-4">
                        {item.greetingCard && (
                          <div className="flex items-center gap-2 px-3 py-2 bg-gold-50 rounded-xl">
                            <Tag className="w-4 h-4 text-gold-600" />
                            <span className="text-sm text-gold-700">
                              贺卡：{item.greetingCard.content || "已选择贺卡"}
                            </span>
                          </div>
                        )}
                        {item.isAnonymous && (
                          <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 rounded-xl">
                            <span className="text-sm text-purple-700">匿名送花</span>
                          </div>
                        )}
                        {item.message && (
                          <div className="flex items-center gap-2 px-3 py-2 bg-leaf-50 rounded-xl">
                            <span className="text-sm text-leaf-700 line-clamp-1">
                              备注：{item.message}
                            </span>
                          </div>
                        )}
                        <button
                          onClick={() => handleToggleEdit(item.productId)}
                          className="text-sm text-rose-600 hover:underline flex items-center gap-1"
                        >
                          <FileText className="w-4 h-4" />
                          编辑
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {!item.greetingCard && !item.message && editingItemId !== item.productId && (
                  <div className="mt-4 pt-4 border-t border-cream-100">
                    <button
                      onClick={() => handleToggleEdit(item.productId)}
                      className="text-sm text-rose-600 hover:underline flex items-center gap-1"
                    >
                      <FileText className="w-4 h-4" />
                      添加贺卡/留言
                    </button>
                  </div>
                )}
              </div>
            ))}

            <DeliverySlotPicker
              slots={slots}
              selectedSlotId={selectedSlotId || undefined}
              onSelect={(slot) => setSelectedSlot(slot.id)}
            />
          </div>

          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-rose-500" />
                订单摘要
              </h3>

              <div className="space-y-3 mb-5">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">商品小计</span>
                  <span className="font-medium text-gray-800">¥{subtotal}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">配送费</span>
                  <span className={cn("font-medium", deliveryFee === 0 ? "text-leaf-600" : "text-gray-800")}>
                    {deliveryFee === 0 ? "免运费" : `¥${deliveryFee}`}
                  </span>
                </div>
                {deliveryFee > 0 && (
                  <p className="text-xs text-gold-600 bg-gold-50 px-3 py-1.5 rounded-lg">
                    再购 ¥{200 - subtotal} 即可免运费
                  </p>
                )}
              </div>

              <div className="pt-5 border-t border-cream-200 mb-6">
                <div className="flex items-end justify-between">
                  <span className="text-gray-600">应付总额</span>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-rose-600">¥{finalTotal}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="w-full py-4 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-full font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2"
              >
                <CreditCard className="w-5 h-5" />
                去结算
              </button>

              <p className="text-xs text-gray-400 text-center mt-4">
                支持多种支付方式，安全便捷
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
