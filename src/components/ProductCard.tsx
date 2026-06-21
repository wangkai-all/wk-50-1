import { useState } from "react";
import { ShoppingCart, Flame, Sparkles, Leaf, Sun, Snowflake, TreeDeciduous } from "lucide-react";
import type { Product, Season } from "../../shared/types";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onViewDetail?: (product: Product) => void;
}

const seasonIconMap: Record<Season, { icon: typeof Leaf; label: string; color: string }> = {
  spring: { icon: Leaf, label: "春季", color: "bg-green" },
  summer: { icon: Sun, label: "夏季", color: "bg-yellow" },
  autumn: { icon: TreeDeciduous, label: "秋季", color: "bg-orange" },
  winter: { icon: Snowflake, label: "冬季", color: "bg-blue" },
  all: { icon: Sparkles, label: "四季", color: "bg-purple" },
};

export default function ProductCard({ product, onAddToCart, onViewDetail }: ProductCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const seasonInfo = seasonIconMap[product.seasonTag] || seasonIconMap.all;
  const SeasonIcon = seasonInfo.icon;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAdding(true);
    onAddToCart?.(product);
    setTimeout(() => setIsAdding(false), 800);
  };

  const discount =
    product.originalPrice
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;

  return (
    <div
      className="card-hover cursor-pointer group animate-fade-in"
      onClick={() => onViewDetail?.(product)}
    >
      <div className="relative aspect-square overflow-hidden bg-cream-100">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 border-3 border-rose-200 border-t-rose-500 rounded-full animate-spin" />
          </div>
        )}
        <img
          src={product.images[0]}
          alt={product.name}
          onLoad={() => setImageLoaded(true)}
          className={cn(
            "w-full h-full object-cover transition-all duration-500 group-hover:scale-110",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
        />

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isHot && (
            <span className="badge bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-soft">
              <Flame className="w-3 h-3 mr-1" />
              热销
            </span>
          )}
          {product.isNew && (
            <span className="badge bg-gradient-to-r from-leaf-500 to-leaf-600 text-white shadow-soft">
              <Sparkles className="w-3 h-3 mr-1" />
              新品
            </span>
          )}
          {discount > 0 && (
            <span className="badge bg-gradient-to-r from-gold-400 to-gold-500 text-white shadow-soft">
              -{discount}%
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3">
          <span
            className={cn(
              "badge",
              seasonInfo.color === "bg-green" && "bg-green-100 text-green-700",
              seasonInfo.color === "bg-yellow" && "bg-yellow-100 text-yellow-700",
              seasonInfo.color === "bg-orange" && "bg-orange-100 text-orange-700",
              seasonInfo.color === "bg-blue" && "bg-blue-100 text-blue-700",
              seasonInfo.color === "bg-purple" && "bg-purple-100 text-purple-700"
            )}
          >
            <SeasonIcon className="w-3 h-3 mr-1" />
            {seasonInfo.label}
          </span>
        </div>

        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="px-4 py-2 bg-white/95 rounded-2xl text-gray-800 font-semibold text-sm">
              已售罄
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-serif font-semibold text-gray-800 text-base mb-1 line-clamp-1 group-hover:text-rose-600 transition-colors">
          {product.name}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-1 mb-3">
          {product.description}
        </p>

        <div className="flex items-end justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-rose-600">
              ¥{product.price}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-gray-400 line-through">
              ¥{product.originalPrice}
            </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || isAdding}
            className={cn(
              "flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300",
              product.stock === 0
                ? "bg-gray-200 cursor-not-allowed"
                : isAdding
                ? "bg-leaf-500 scale-110"
                : "bg-gradient-to-br from-rose-400 to-rose-500 hover:from-rose-500 hover:to-rose-600 hover:shadow-hover hover:scale-110 active:scale-95"
            )}
          >
            <ShoppingCart
              className={cn(
                "w-5 h-5 transition-colors",
                product.stock === 0 ? "text-gray-400" : "text-white"
              )}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
