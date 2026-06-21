import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Flower2,
  Gift,
  Calendar,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Sun,
  Leaf,
  Snowflake,
  TreeDeciduous,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useCartStore } from "@/store/cartStore";
import { productsApi } from "@/api/endpoints";
import type { Product, ProductType, Season } from "../../shared/types";

const typeTabs: { key: ProductType | "all"; label: string; icon: typeof Flower2 }[] = [
  { key: "all", label: "全部", icon: Sparkles },
  { key: "bouquet", label: "花束", icon: Flower2 },
  { key: "giftbox", label: "礼盒", icon: Gift },
  { key: "subscription", label: "订阅周花", icon: Calendar },
];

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

export default function Home() {
  const navigate = useNavigate();
  const { addItem, getItemCount } = useCartStore();
  const [activeTab, setActiveTab] = useState<ProductType | "all">("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const result = await productsApi.list();
        setProducts(result.items);
      } catch (error) {
        console.error("加载商品列表失败:", error);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  const filteredProducts =
    activeTab === "all"
      ? products
      : products.filter((p) => p.type === activeTab);

  const hotProducts = products.filter((p) => p.isHot);
  const currentSeason: Season = "spring";
  const seasonProducts = products.filter(
    (p) => p.seasonTag === currentSeason || p.seasonTag === "all"
  );

  const handleAddToCart = (product: Product) => {
    addItem(product);
  };

  const handleViewDetail = (product: Product) => {
    navigate(`/products/${product.id}`);
  };

  const SeasonIcon = seasonIconMap[currentSeason];

  return (
    <div className="min-h-screen flex flex-col bg-cream-50">
      <Navbar cartItemCount={getItemCount()} />

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=1600"
              alt="鲜花背景"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-rose-900/70 via-rose-800/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-cream-50 via-transparent to-transparent" />
          </div>

          <div className="relative container mx-auto px-4 py-20 md:py-32">
            <div className="max-w-2xl animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-6 animate-slide-up stagger-1">
                <Sparkles className="w-4 h-4 text-gold-300" />
                <span className="text-sm text-white/90 font-medium">
                  春季新品上市 · 限时9折
                </span>
              </div>

              <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6 leading-tight animate-slide-up stagger-2">
                花语时光
                <br />
                <span className="bg-gradient-to-r from-gold-300 to-gold-500 bg-clip-text text-transparent">
                  让每一束花诉说心意
                </span>
              </h1>

              <p className="text-lg md:text-xl text-white/80 mb-8 leading-relaxed animate-slide-up stagger-3">
                精选全球优质花材，资深花艺师匠心打造，
                <br className="hidden md:block" />
                2小时极速送达，传递您最真挚的情感。
              </p>

              <div className="flex flex-wrap gap-4 animate-slide-up stagger-4">
                <button
                  onClick={() => navigate("/products")}
                  className="px-8 py-4 bg-gradient-to-r from-rose-400 to-rose-500 text-white rounded-full font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center gap-2"
                >
                  立即选购
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => navigate("/subscriptions")}
                  className="px-8 py-4 bg-white/20 backdrop-blur-sm border-2 border-white/40 text-white rounded-full font-semibold hover:bg-white/30 transition-all duration-300 flex items-center gap-2"
                >
                  <Calendar className="w-5 h-5" />
                  订阅周花
                </button>
              </div>
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <ChevronRight className="w-6 h-6 text-white/60 rotate-90" />
          </div>
        </section>

        <section className="container mx-auto px-4 py-12 md:py-16">
          <div className="card p-4 md:p-6 mb-12 animate-fade-in">
            <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4">
              {typeTabs.map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-full font-medium transition-all duration-300 ${
                      isActive
                        ? "bg-gradient-to-r from-rose-400 to-rose-500 text-white shadow-lg"
                        : "bg-cream-50 text-gray-600 hover:bg-rose-50 hover:text-rose-600"
                    }`}
                  >
                    <TabIcon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="section-title flex items-center gap-3">
                  <SeasonIcon className="w-7 h-7 text-leaf-500" />
                  {seasonTextMap[currentSeason]}推荐
                </h2>
                <p className="section-subtitle">
                  当季精选花材，新鲜直送，为您带来最美好的季节问候
                </p>
              </div>
              <button
                onClick={() => navigate("/products")}
                className="hidden md:flex items-center gap-1 text-rose-600 font-medium hover:gap-2 transition-all"
              >
                查看全部
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {loading ? (
              <div className="py-20">
                <LoadingSpinner size="lg" label="加载中..." />
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {seasonProducts.slice(0, 8).map((product, index) => (
                  <div
                    key={product.id}
                    style={{ animationDelay: `${index * 0.1}s` }}
                    className="animate-slide-up"
                  >
                    <ProductCard
                      product={product}
                      onAddToCart={handleAddToCart}
                      onViewDetail={handleViewDetail}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="section-title flex items-center gap-3">
                  <TrendingUp className="w-7 h-7 text-rose-500" />
                  热销排行
                </h2>
                <p className="section-subtitle">最受欢迎的花束，见证无数动人时刻</p>
              </div>
              <button
                onClick={() => navigate("/products")}
                className="hidden md:flex items-center gap-1 text-rose-600 font-medium hover:gap-2 transition-all"
              >
                查看全部
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {loading ? (
              <div className="py-20">
                <LoadingSpinner size="lg" label="加载中..." />
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {hotProducts.slice(0, 4).map((product, index) => (
                  <div
                    key={product.id}
                    style={{ animationDelay: `${index * 0.1}s` }}
                    className="animate-slide-up relative"
                  >
                    <div className="absolute -top-2 -left-2 z-10 w-8 h-8 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                      {index + 1}
                    </div>
                    <ProductCard
                      product={product}
                      onAddToCart={handleAddToCart}
                      onViewDetail={handleViewDetail}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="container mx-auto px-4 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "极速配送",
                desc: "2小时内送达，新鲜直达",
                icon: "🚴",
                bg: "from-rose-50 to-rose-100",
              },
              {
                title: "品质保证",
                desc: "全球精选花材，7天保鲜",
                icon: "🌿",
                bg: "from-leaf-50 to-leaf-100",
              },
              {
                title: "贴心服务",
                desc: "专属客服，售后无忧",
                icon: "💝",
                bg: "from-gold-50 to-gold-100",
              },
            ].map((item, index) => (
              <div
                key={item.title}
                style={{ animationDelay: `${index * 0.1}s` }}
                className={`card p-8 bg-gradient-to-br ${item.bg} animate-slide-up hover:shadow-hover hover:-translate-y-1 transition-all duration-300`}
              >
                <div className="text-5xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-serif font-semibold text-gray-800 mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
