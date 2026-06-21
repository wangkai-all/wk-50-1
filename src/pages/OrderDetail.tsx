import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ChevronLeft,
  MapPin,
  User,
  Phone,
  FileText,
  Camera,
  RefreshCcw,
  AlertTriangle,
  Check,
  X,
  ArrowRightLeft,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StatusBadge from "@/components/StatusBadge";
import TimeLine from "@/components/TimeLine";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useCartStore } from "@/store/cartStore";
import { useOrderStore } from "@/store/orderStore";
import { cn } from "@/lib/utils";
import type { Order, SubstitutionRecord } from "../../shared/types";

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getItemCount } = useCartStore();
  const { currentOrder, fetchOrderDetail, refundOrder, isLoading } = useOrderStore();

  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [refundLoading, setRefundLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchOrderDetail(id);
    }
  }, [id, fetchOrderDetail]);

  const mockOrder: Order = {
    id: id || "order-mock-001",
    userId: "user-1",
    userName: "张三",
    userPhone: "13800138000",
    userAddress: "上海市静安区南京西路1788号国际中心1楼",
    items: [
      {
        productId: "prod-001",
        productName: "浪漫红玫瑰",
        productImage:
          "https://images.unsplash.com/photo-1518882605630-8eb5256a5e53?w=400",
        quantity: 1,
        price: 399,
      },
    ],
    totalAmount: 399,
    status: "delivering",
    deliverySlotId: "slot-003",
    deliverySlot: {
      id: "slot-003",
      date: new Date().toISOString().split("T")[0],
      startTime: "14:00",
      endTime: "16:00",
      capacity: 20,
      booked: 8,
      isFestival: false,
      isLimited: false,
    },
    greetingCard: {
      style: "classic",
      content: "亲爱的，愿我们的爱情如这束玫瑰般热烈绽放，永远娇艳动人。",
      sender: "你的另一半",
    },
    isAnonymous: false,
    message: "请轻拿轻放，谢谢！",
    photoPlaceholder: {
      status: "pending",
    },
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    floristName: "林小艺",
    riderName: "张速达",
    substitution: {
      id: "sub-001",
      orderId: id || "order-mock-001",
      originalSkus: [
        { skuId: "sku-001", skuName: "厄瓜多尔红玫瑰", quantity: 33 },
      ],
      substituteSkus: [
        { skuId: "sku-004", skuName: "香槟玫瑰", quantity: 33 },
      ],
      status: "user_confirmed",
      notificationIdempotencyKey: "key-001",
      notifiedAt: new Date(Date.now() - 7200000).toISOString(),
      confirmedAt: new Date(Date.now() - 7000000).toISOString(),
      priceAdjustment: 0,
    },
    trackingEvents: [
      {
        status: "订单创建",
        time: new Date(Date.now() - 3600000 * 3).toISOString(),
        description: "订单已创建成功",
      },
      {
        status: "支付成功",
        time: new Date(Date.now() - 3600000 * 2.8).toISOString(),
        description: "订单已支付，等待花艺师接单",
      },
      {
        status: "花艺师接单",
        time: new Date(Date.now() - 3600000 * 2).toISOString(),
        description: "林小艺花艺师已接单，开始准备花材",
      },
      {
        status: "制作中",
        time: new Date(Date.now() - 3600000 * 1.5).toISOString(),
        description: "花艺师正在精心制作您的花束",
      },
      {
        status: "制作完成",
        time: new Date(Date.now() - 3600000 * 0.8).toISOString(),
        description: "花束制作完成，等待骑手取货",
      },
      {
        status: "骑手接单",
        time: new Date(Date.now() - 3600000 * 0.5).toISOString(),
        description: "张速达骑手已接单，正在前往取货",
      },
      {
        status: "配送中",
        time: new Date(Date.now() - 1800000).toISOString(),
        description: "骑手正在配送，请保持电话畅通",
      },
    ],
  };

  const order = currentOrder || mockOrder;

  const canRefund = ["paid", "pending_florist", "florist_accepted", "making"].includes(
    order.status
  );

  const handleRefund = async () => {
    if (!refundReason.trim()) return;
    setRefundLoading(true);
    const success = await refundOrder(order.id, refundReason);
    setRefundLoading(false);
    if (success) {
      setShowRefundModal(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Navbar cartItemCount={getItemCount()} />

      <main className="flex-1 container mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/orders")}
          className="flex items-center gap-2 text-gray-500 hover:text-rose-600 transition-colors mb-6"
        >
          <ChevronLeft className="w-5 h-5" />
          返回订单列表
        </button>

        {isLoading && !currentOrder ? (
          <div className="py-20">
            <LoadingSpinner size="lg" label="加载订单详情..." />
          </div>
        ) : (
          <>
            <div className="card p-6 mb-6 animate-fade-in">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-800 mb-2">
                    订单详情
                  </h1>
                  <p className="text-sm text-gray-500">订单号：{order.id}</p>
                </div>
                <StatusBadge status={order.status} type="order" size="md" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-rose-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-0.5">收货人</p>
                    <p className="font-medium text-gray-800">
                      {order.userName}
                    </p>
                    <p className="text-sm text-gray-500">{order.userPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-leaf-50 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-leaf-500" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-0.5">配送地址</p>
                    <p className="font-medium text-gray-800">
                      {order.userAddress}
                    </p>
                  </div>
                </div>
                {order.deliverySlot && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gold-50 flex items-center justify-center flex-shrink-0">
                      <Phone className="w-5 h-5 text-gold-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-0.5">配送时段</p>
                      <p className="font-medium text-gray-800">
                        {order.deliverySlot.startTime} - {order.deliverySlot.endTime}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <TimeLine order={order} className="animate-slide-up stagger-1" />

                <div className="card p-6 animate-slide-up stagger-2">
                  <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-rose-500" />
                    商品清单
                  </h3>
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center gap-4 p-4 bg-cream-50 rounded-2xl"
                      >
                        <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-cream-100">
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-800 mb-1">
                            {item.productName}
                          </h4>
                          <p className="text-sm text-gray-500">
                            数量 × {item.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-rose-600">
                            ¥{item.price * item.quantity}
                          </p>
                          <p className="text-xs text-gray-400">
                            ¥{item.price} / 件
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-5 border-t border-cream-100">
                    <div className="flex justify-end">
                      <div className="text-right">
                        <p className="text-gray-500 mb-1">商品总计</p>
                        <p className="text-2xl font-bold text-rose-600">
                          ¥{order.totalAmount}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {(order.greetingCard || order.message || order.isAnonymous) && (
                  <div className="card p-6 animate-slide-up stagger-3">
                    <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-rose-500" />
                      贺卡与留言
                    </h3>
                    <div className="space-y-4">
                      {order.greetingCard && (
                        <div className="p-5 bg-gradient-to-br from-gold-50 to-cream-50 rounded-2xl border border-gold-100">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="px-3 py-1 bg-gold-100 text-gold-700 rounded-full text-xs font-medium">
                              贺卡 · {order.greetingCard.style === "classic" ? "经典" : order.greetingCard.style === "modern" ? "现代" : "简约"}
                            </span>
                          </div>
                          <p className="text-gray-700 leading-relaxed italic">
                            "{order.greetingCard.content}"
                          </p>
                          {order.greetingCard.sender && (
                            <p className="mt-3 text-sm text-gray-500 text-right">
                              — {order.greetingCard.sender}
                            </p>
                          )}
                        </div>
                      )}
                      {order.isAnonymous && (
                        <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-purple-600" />
                          </div>
                          <span className="text-purple-700 font-medium">
                            匿名送花
                          </span>
                        </div>
                      )}
                      {order.message && (
                        <div className="flex items-start gap-3 p-4 bg-leaf-50 rounded-xl">
                          <div className="w-8 h-8 rounded-full bg-leaf-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FileText className="w-4 h-4 text-leaf-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-leaf-800 mb-1">
                              配送备注
                            </p>
                            <p className="text-leaf-700">{order.message}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="card p-6 animate-slide-up stagger-4">
                  <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-rose-500" />
                    照片回传
                  </h3>
                  {order.photoPlaceholder?.status === "uploaded" ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {order.photoPlaceholder.url && (
                        <img
                          src={order.photoPlaceholder.url}
                          alt="送达照片"
                          className="w-full aspect-square rounded-xl object-cover"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="p-8 bg-cream-50 rounded-2xl text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-cream-100 flex items-center justify-center">
                        <Camera className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-600 mb-1">照片待上传</p>
                      <p className="text-sm text-gray-400">
                        骑手送达后将为您回传花束照片
                      </p>
                    </div>
                  )}
                </div>

                {order.substitution && (
                  <SubstitutionCard substitution={order.substitution} />
                )}
              </div>

              <div className="space-y-6">
                <div className="card p-6 animate-slide-up stagger-2">
                  <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5">
                    订单信息
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">订单号</span>
                      <span className="text-gray-800 font-mono">{order.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">下单时间</span>
                      <span className="text-gray-800">
                        {new Date(order.createdAt).toLocaleString("zh-CN")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">商品金额</span>
                      <span className="text-gray-800">¥{order.totalAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">配送费</span>
                      <span className="text-leaf-600">免运费</span>
                    </div>
                    <div className="pt-3 border-t border-cream-100">
                      <div className="flex justify-between items-end">
                        <span className="text-gray-600 font-medium">实付金额</span>
                        <span className="text-2xl font-bold text-rose-600">
                          ¥{order.totalAmount}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {canRefund && (
                  <div className="card p-6 animate-slide-up stagger-3">
                    <button
                      onClick={() => setShowRefundModal(true)}
                      className="w-full py-3.5 bg-white border-2 border-rose-300 text-rose-600 rounded-full font-medium hover:bg-rose-50 hover:border-rose-400 transition-all flex items-center justify-center gap-2"
                    >
                      <RefreshCcw className="w-5 h-5" />
                      申请退款
                    </button>
                    <p className="text-xs text-gray-400 text-center mt-3">
                      制作完成前可申请退款
                    </p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {showRefundModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="card p-6 w-full max-w-md animate-scale-in">
            <h3 className="text-xl font-serif font-bold text-gray-800 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-rose-500" />
              申请退款
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              请填写退款原因，我们将尽快为您处理
            </p>

            <div className="mb-5">
              <label className="block text-sm text-gray-600 mb-2">退款原因</label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="请详细描述退款原因..."
                className="input-field min-h-[120px] resize-none"
                maxLength={500}
              />
              <p className="text-xs text-gray-400 text-right mt-1">
                {refundReason.length}/500
              </p>
            </div>

            {refundLoading ? (
              <div className="py-4">
                <LoadingSpinner size="md" label="提交中..." />
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={handleRefund}
                  disabled={!refundReason.trim()}
                  className="w-full py-3.5 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="w-5 h-5" />
                  确认申请
                </button>
                <button
                  onClick={() => setShowRefundModal(false)}
                  className="w-full py-3 bg-white border border-cream-300 text-gray-600 rounded-full font-medium hover:bg-cream-50 transition-all flex items-center justify-center gap-2"
                >
                  <X className="w-5 h-5" />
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

function SubstitutionCard({
  substitution,
}: {
  substitution: SubstitutionRecord;
}) {
  return (
    <div className="card p-6 animate-slide-up stagger-5">
      <h3 className="text-lg font-serif font-semibold text-gray-800 mb-5 flex items-center gap-2">
        <ArrowRightLeft className="w-5 h-5 text-amber-500" />
        花材替代记录
      </h3>

      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 mb-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-600">状态</span>
          <StatusBadge
            status={substitution.status}
            type="substitution"
            size="sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500 mb-2">原花材</p>
            <div className="space-y-2">
              {substitution.originalSkus.map((sku) => (
                <div
                  key={sku.skuId}
                  className="flex items-center gap-2 p-2 bg-white rounded-lg"
                >
                  <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center">
                    <X className="w-4 h-4 text-rose-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {sku.skuName}
                    </p>
                    <p className="text-xs text-gray-500">× {sku.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-500 mb-2">替代花材</p>
            <div className="space-y-2">
              {substitution.substituteSkus.map((sku) => (
                <div
                  key={sku.skuId}
                  className="flex items-center gap-2 p-2 bg-white rounded-lg"
                >
                  <div className="w-8 h-8 rounded-full bg-leaf-100 flex items-center justify-center">
                    <Check className="w-4 h-4 text-leaf-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {sku.skuName}
                    </p>
                    <p className="text-xs text-gray-500">× {sku.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {substitution.priceAdjustment !== 0 && (
          <div className="mt-4 pt-3 border-t border-amber-200">
            <p className="text-sm text-gray-600">
              差价调整：
              <span
                className={cn(
                  "ml-2 font-semibold",
                  substitution.priceAdjustment > 0
                    ? "text-rose-600"
                    : "text-leaf-600"
                )}
              >
                {substitution.priceAdjustment > 0 ? "+" : ""}¥
                {substitution.priceAdjustment}
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
