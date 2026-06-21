import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Zap,
  Heart,
  Share2,
  Info,
  Package,
  User,
  FileText,
  Sparkles,
  Leaf,
  Sun,
  Snowflake,
  TreeDeciduous,
  Check,
  Minus,
  Plus,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DeliverySlotPicker from "@/components/DeliverySlotPicker";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useCartStore } from "@/store/cartStore";
import { cn } from "@/lib/utils";
import { productsApi, skusApi, deliverySlotsApi } from "@/api/endpoints";
import type {
  Product,
  FlowerSKU,
  DeliverySlot,
  Season,
  GreetingCard,
} from "../../shared/types";

const seasonTextMap: Record<Season, string> = {
  spring: "春季",
  summer: "夏季",
  autumn: "秋季",
  winter: "冬季",
  all: "四季",
};

const seasonIconMap: Record<Season, typeof Leaf> = {
  spring: Leaf,
  summer: Sun,
  autumn: TreeDeciduous,
  winter: Snowflake,
  all: Sparkles,
};

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, getItemCount } = useCartStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [skus, setSkus] = useState<FlowerSKU[]>([]);
  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSlotId, setSelectedSlotId] = useState<string | undefined>();
  const [showSkuTooltip, setShowSkuTooltip] = useState<string | null>(null);
  const [cardStyle, setCardStyle] = useState<GreetingCard["style"]>("classic");
  const [cardContent, setCardContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isBuying, setIsBuying] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [productData, skusData, slotsData] = await Promise.all([
          productsApi.detail(id || ""),
          skusApi.list(),
          deliverySlotsApi.list(),
        ]);
        setProduct(productData);
        setSkus(skusData);
        setSlots(slotsData);
      } catch (error) {
        console.error("加载商品详情失败:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      loadData();
    }
  }, [id]);

  if (loading || !product) {
    return (
      <div className="min-h-screen flex flex-col bg-cream-50">
        <Navbar cartItemCount={getItemCount()} />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="xl" label="加载商品详情..." />
        </div>
        <Footer />
      </div>
    );
  }

  const productSkus = product.flowers
    .map((f) => skus.find((s) => s.id === f.skuId))
    .filter(Boolean) as FlowerSKU[];

  const SeasonIcon = seasonIconMap[product.seasonTag];
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const handleAddToCart = () => {
    setIsAdding(true);
    const greetingCard: GreetingCard | undefined = cardContent
      ? { style: cardStyle, content: cardContent }
      : undefined;
    addItem(product, quantity, greetingCard, isAnonymous, message);
    setTimeout(() => {
      setIsAdding(false);
    }, 800);
  };

  const handleBuyNow = () => {
    setIsBuying(true);
    const greetingCard: GreetingCard | undefined = cardContent
      ? { style: cardStyle, content: cardContent }
      : undefined;
    addItem(product, quantity, greetingCard, isAnonymous, message);
    setTimeout(() => {
      setIsBuying(false);
      navigate("/cart");
    }, 500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Navbar cartItemCount={getItemCount()} />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-rose-600 transition-colors mb-6"
          >
            <ChevronLeft className="w-5 h-5" />
            返回
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <div className="animate-fade-in">
              <div className="relative card overflow-hidden aspect-square mb-4">
                <img
                  src={product.images[currentImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-opacity duration-500"
                />

                {product.images.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-soft hover:bg-white transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5 text-gray-700" />
                    </button>
                    <button
                      onClick={handleNextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-soft hover:bg-white transition-colors"
                    >
                      <ChevronRight className="w-5 h-5 text-gray-700" />
                    </button>
                  </>
                )}

                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {product.isHot && (
                    <span className="badge bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-soft">
                      热销
                    </span>
                  )}
                  {product.isNew && (
                    <span className="badge bg-gradient-to-r from-leaf-500 to-leaf-600 text-white shadow-soft">
                      新品
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="badge bg-gradient-to-r from-gold-400 to-gold-500 text-white shadow-soft">
                      -{discount}%
                    </span>
                  )}
                </div>

                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={() => setIsFavorite(!isFavorite)}
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center shadow-soft transition-all",
                      isFavorite
                        ? "bg-rose-500 text-white"
                        : "bg-white/90 text-gray-600 hover:bg-white"
                    )}
                  >
                    <Heart
                      className={cn("w-5 h-5", isFavorite && "fill-current")}
                    />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-gray-600 shadow-soft hover:bg-white transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {product.images.length > 1 && (
                <div className="flex gap-3">
                  {product.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={cn(
                        "w-20 h-20 rounded-xl overflow-hidden border-2 transition-all",
                        index === currentImageIndex
                          ? "border-rose-400 shadow-soft"
                          : "border-transparent opacity-70 hover:opacity-100"
                      )}
                    >
                      <img
                        src={img}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="animate-slide-up">
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-leaf-50 text-leaf-700 rounded-full text-sm font-medium">
                    <SeasonIcon className="w-4 h-4" />
                    {seasonTextMap[product.seasonTag]}限定
                  </span>
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-cream-100 text-gray-600 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-800 mb-3">
                  {product.name}
                </h1>
                <p className="text-gray-500 text-lg leading-relaxed mb-6">
                  {product.description}
                </p>
              </div>

              <div className="flex items-baseline gap-4 mb-6">
                <span className="text-4xl font-bold text-rose-600">
                  ¥{product.price}
                </span>
                {product.originalPrice && (
                  <span className="text-xl text-gray-400 line-through">
                    ¥{product.originalPrice}
                  </span>
                )}
                {discount > 0 && (
                  <span className="px-2 py-1 bg-rose-50 text-rose-600 rounded-lg text-sm font-medium">
                    省 ¥{product.originalPrice! - product.price}
                  </span>
                )}
              </div>

              <div className="card p-5 mb-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-rose-500" />
                  花材组成
                </h3>
                <div className="flex flex-wrap gap-3">
                  {productSkus.map((sku) => (
                    <div
                      key={sku.id}
                      className="relative group"
                      onMouseEnter={() => setShowSkuTooltip(sku.id)}
                      onMouseLeave={() => setShowSkuTooltip(null)}
                    >
                      <div className="flex items-center gap-2 px-4 py-2 bg-cream-50 rounded-full border border-cream-200 hover:border-rose-300 hover:bg-rose-50 transition-all cursor-help">
                        <img
                          src={sku.image}
                          alt={sku.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <span className="text-sm font-medium text-gray-700">
                          {sku.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          x{product.flowers.find((f) => f.skuId === sku.id)?.quantity}
                        </span>
                        <Info className="w-3.5 h-3.5 text-gray-400" />
                      </div>

                      {showSkuTooltip === sku.id && (
                        <div className="absolute z-20 bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 p-4 bg-white rounded-2xl shadow-card border border-cream-200 animate-scale-in">
                          <div className="flex items-center gap-3 mb-3">
                            <img
                              src={sku.image}
                              alt={sku.name}
                              className="w-12 h-12 rounded-xl object-cover"
                            />
                            <div>
                              <h4 className="font-semibold text-gray-800">
                                {sku.name}
                              </h4>
                              <p className="text-sm text-gray-500">
                                {sku.color} · 保鲜{sku.shelfLifeDays}天
                              </p>
                            </div>
                          </div>
                          <div className="pt-3 border-t border-cream-100">
                            <p className="text-xs text-gray-400 mb-1">花语</p>
                            <p className="text-sm text-gray-700 leading-relaxed">
                              {sku.meaning}
                            </p>
                          </div>
                          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r border-b border-cream-200 rotate-45" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Minus className="w-5 h-5 text-rose-500" />
                    数量
                  </h3>
                  <div
                    className={cn(
                      "flex items-center gap-1 text-sm",
                      product.stock <= 10 ? "text-rose-600" : "text-leaf-600"
                    )}
                  >
                    {product.stock <= 10 ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                        仅剩 {product.stock} 束
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        库存充足（{product.stock}）
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-cream-50 rounded-full overflow-hidden border border-cream-200">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-semibold text-gray-800">
                      {quantity}
                    </span>
                    <button
                      onClick={() =>
                        setQuantity(Math.min(product.stock, quantity + 1))
                      }
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="card p-5 mb-6">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-rose-500" />
                  贺卡与留言
                </h3>

                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">贺卡样式</p>
                  <div className="flex gap-2">
                    {(["classic", "modern", "minimal"] as const).map((style) => (
                      <button
                        key={style}
                        onClick={() => setCardStyle(style)}
                        className={cn(
                          "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                          cardStyle === style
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

                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    贺卡内容 <span className="text-gray-400">（可选）</span>
                  </p>
                  <textarea
                    value={cardContent}
                    onChange={(e) => setCardContent(e.target.value)}
                    placeholder="写下您想对TA说的话..."
                    className="input-field min-h-[80px] resize-none"
                    maxLength={200}
                  />
                  <p className="text-xs text-gray-400 text-right mt-1">
                    {cardContent.length}/200
                  </p>
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-rose-500 focus:ring-rose-300"
                    />
                    <span className="text-sm text-gray-600">匿名送花</span>
                  </label>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    附言 <span className="text-gray-400">（可选）</span>
                  </p>
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="给配送人员的备注..."
                    className="input-field"
                    maxLength={100}
                  />
                </div>
              </div>

              <DeliverySlotPicker
                slots={slots}
                selectedSlotId={selectedSlotId}
                onSelect={(slot) => setSelectedSlotId(slot.id)}
                className="mb-6"
              />

              <div className="flex gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={isAdding || product.stock === 0}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-4 rounded-full font-semibold transition-all duration-300",
                    product.stock === 0
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : isAdding
                      ? "bg-leaf-500 text-white"
                      : "bg-white border-2 border-rose-400 text-rose-600 hover:bg-rose-50"
                  )}
                >
                  <ShoppingCart className="w-5 h-5" />
                  {isAdding ? "已加入" : "加入购物车"}
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={isBuying || product.stock === 0}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-4 rounded-full font-semibold transition-all duration-300",
                    product.stock === 0
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]"
                  )}
                >
                  <Zap className="w-5 h-5" />
                  {isBuying ? "跳转中..." : "立即购买"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
