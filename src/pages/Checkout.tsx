import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  MapPin,
  User,
  Phone,
  CreditCard,
  Check,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import { useCartStore } from "@/store/cartStore";
import { useOrderStore } from "@/store/orderStore";
import { useUserStore } from "@/store/userStore";
import { cn } from "@/lib/utils";

type PaymentMethod = "alipay" | "wechat" | "card";

export default function Checkout() {
  const navigate = useNavigate();
  const {
    items,
    getSubtotal,
    getTotal,
    getItemCount,
    selectedSlotId,
    clearCart,
    userName: cartUserName,
    userPhone: cartUserPhone,
    userAddress: cartUserAddress,
    setUserInfo,
  } = useCartStore();

  const { createOrder, sandboxPay, isLoading } = useOrderStore();
  const { user } = useUserStore();

  const [userName, setUserName] = useState(cartUserName);
  const [userPhone, setUserPhone] = useState(cartUserPhone);
  const [userAddress, setUserAddress] = useState(cartUserAddress);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("alipay");
  const [showPayModal, setShowPayModal] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
            onClick={() => navigate("/cart")}
            className="flex items-center gap-2 text-gray-500 hover:text-rose-600 transition-colors mb-6"
          >
            <ChevronLeft className="w-5 h-5" />
            返回购物车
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

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!userName.trim()) {
      newErrors.userName = "请输入收货人姓名";
    }

    if (!userPhone.trim()) {
      newErrors.userPhone = "请输入手机号码";
    } else if (!/^1[3-9]\d{9}$/.test(userPhone.trim())) {
      newErrors.userPhone = "请输入正确的手机号码";
    }

    if (!userAddress.trim()) {
      newErrors.userAddress = "请输入详细地址";
    }

    if (!selectedSlotId) {
      newErrors.slot = "请选择配送时段";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOrder = async () => {
    if (!validateForm()) return;

    setUserInfo({ userName, userPhone, userAddress });
    setShowPayModal(true);
  };

  const handlePay = async () => {
    if (!selectedSlotId) return;

    const orderItems = items.map((item) => ({
      productId: item.productId,
      productName: item.product.name,
      productImage: item.product.images[0],
      quantity: item.quantity,
      price: item.product.price,
    }));

    const userId = user?.id || `user_${Date.now()}`;

    const order = await createOrder({
      userId,
      items: orderItems,
      totalAmount: finalTotal,
      deliverySlotId: selectedSlotId,
      userName,
      userPhone,
      userAddress,
      isAnonymous: items.some((item) => item.isAnonymous),
      greetingCard: items.find((item) => item.greetingCard)?.greetingCard,
      message: items.find((item) => item.message)?.message,
    });

    if (order) {
      const paySuccess = await sandboxPay({
        orderId: order.id,
        amount: finalTotal,
        paymentMethod,
      });

      if (paySuccess) {
        clearCart();
        setShowPayModal(false);
        navigate(`/orders/${order.id}`);
      }
    }
  };

  const paymentOptions: { key: PaymentMethod; label: string; color: string }[] = [
    { key: "alipay", label: "支付宝", color: "text-blue-500" },
    { key: "wechat", label: "微信支付", color: "text-green-500" },
    { key: "card", label: "银行卡", color: "text-purple-500" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Navbar cartItemCount={getItemCount()} />

      <main className="flex-1 container mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/cart")}
          className="flex items-center gap-2 text-gray-500 hover:text-rose-600 transition-colors mb-6"
        >
          <ChevronLeft className="w-5 h-5" />
          返回购物车
        </button>

        <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-800 mb-8">
          确认订单
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6 animate-fade-in">
              <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-rose-500" />
                收货地址
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-2">
                    <User className="w-4 h-4 inline mr-1" />
                    收货人
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="请输入姓名"
                    className={cn(
                      "input-field",
                      errors.userName && "border-rose-400 focus:ring-rose-300"
                    )}
                  />
                  {errors.userName && (
                    <p className="text-xs text-rose-500 mt-1">{errors.userName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" />
                    手机号码
                  </label>
                  <input
                    type="tel"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    placeholder="请输入手机号"
                    className={cn(
                      "input-field",
                      errors.userPhone && "border-rose-400 focus:ring-rose-300"
                    )}
                  />
                  {errors.userPhone && (
                    <p className="text-xs text-rose-500 mt-1">{errors.userPhone}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    详细地址
                  </label>
                  <input
                    type="text"
                    value={userAddress}
                    onChange={(e) => setUserAddress(e.target.value)}
                    placeholder="请输入详细地址，如：XX路XX号XX小区XX栋XX单元"
                    className={cn(
                      "input-field",
                      errors.userAddress && "border-rose-400 focus:ring-rose-300"
                    )}
                  />
                  {errors.userAddress && (
                    <p className="text-xs text-rose-500 mt-1">{errors.userAddress}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="card p-6 animate-slide-up stagger-1">
              <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-rose-500" />
                商品清单
              </h3>

              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-4 p-3 bg-cream-50 rounded-xl"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-cream-100">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-800 line-clamp-1">
                        {item.product.name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        × {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-rose-600">
                        ¥{item.product.price * item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6 animate-slide-up stagger-2">
              <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-rose-500" />
                支付方式
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {paymentOptions.map((option) => {
                  const isSelected = paymentMethod === option.key;
                  return (
                    <button
                      key={option.key}
                      onClick={() => setPaymentMethod(option.key)}
                      className={cn(
                        "relative p-4 rounded-2xl border-2 text-left transition-all duration-300",
                        isSelected
                          ? "bg-gradient-to-br from-rose-50 to-rose-100 border-rose-400 shadow-soft"
                          : "bg-white border-cream-200 hover:border-rose-300 hover:bg-cream-50"
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={cn(
                            "font-semibold",
                            isSelected ? "text-rose-600" : "text-gray-700"
                          )}
                        >
                          {option.label}
                        </span>
                        {isSelected && (
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        沙箱环境 · 模拟支付
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 p-4 bg-leaf-50 rounded-2xl flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-leaf-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-leaf-800 mb-1">
                    安全支付保障
                  </p>
                  <p className="text-xs text-leaf-600">
                    您的支付信息将受到加密保护，我们承诺不会存储您的敏感支付数据。
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24 animate-slide-up stagger-3">
              <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5">
                订单摘要
              </h3>

              <div className="space-y-3 mb-5">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">商品数量</span>
                  <span className="font-medium text-gray-800">
                    {getItemCount()} 件
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">商品小计</span>
                  <span className="font-medium text-gray-800">¥{subtotal}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">配送费</span>
                  <span
                    className={cn(
                      "font-medium",
                      deliveryFee === 0 ? "text-leaf-600" : "text-gray-800"
                    )}
                  >
                    {deliveryFee === 0 ? "免运费" : `¥${deliveryFee}`}
                  </span>
                </div>
              </div>

              <div className="pt-5 border-t border-cream-200 mb-6">
                <div className="flex items-end justify-between">
                  <span className="text-gray-600">应付总额</span>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-rose-600">
                      ¥{finalTotal}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleSubmitOrder}
                disabled={isLoading}
                className="w-full py-4 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-full font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <CreditCard className="w-5 h-5" />
                提交订单
              </button>

              <p className="text-xs text-gray-400 text-center mt-4">
                提交即表示同意《用户协议》和《隐私政策》
              </p>
            </div>
          </div>
        </div>
      </main>

      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="card p-8 w-full max-w-md animate-scale-in">
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-rose-100 to-rose-200 flex items-center justify-center">
                <CreditCard className="w-8 h-8 text-rose-600" />
              </div>
              <h3 className="text-xl font-serif font-bold text-gray-800 mb-2">
                确认支付
              </h3>
              <p className="text-gray-500">
                {paymentOptions.find((p) => p.key === paymentMethod)?.label} 支付
              </p>
            </div>

            <div className="text-center py-6 mb-6 bg-cream-50 rounded-2xl">
              <p className="text-sm text-gray-500 mb-1">支付金额</p>
              <p className="text-4xl font-bold text-rose-600">¥{finalTotal}</p>
            </div>

            {isLoading ? (
              <div className="py-4">
                <LoadingSpinner size="md" label="支付处理中..." />
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={handlePay}
                  className="w-full py-4 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  确认支付
                </button>
                <button
                  onClick={() => setShowPayModal(false)}
                  className="w-full py-3 bg-white border border-cream-300 text-gray-600 rounded-full font-medium hover:bg-cream-50 transition-all"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
