import {
  Flower2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Heart,
  Instagram,
  Twitter,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-cream-50 to-cream-100 border-t border-cream-200 mt-auto">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center shadow-soft">
                <Flower2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-serif font-bold text-gray-800 leading-tight">
                  花语时光
                </h3>
                <p className="text-xs text-gray-400 leading-tight">
                  Floral Moments
                </p>
              </div>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed mb-4">
              用心传递每一份温暖与美好，让鲜花成为生活中最动人的点缀。我们精选当季优质花材，由资深花艺师匠心打造。
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="w-9 h-9 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-500 hover:text-rose-600 hover:shadow-hover transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-500 hover:text-rose-600 hover:shadow-hover transition-all"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-4 bg-gradient-to-b from-rose-400 to-rose-600 rounded-full" />
              服务说明
            </h4>
            <ul className="space-y-2.5">
              {[
                { label: "配送范围", href: "#" },
                { label: "保鲜承诺", href: "#" },
                { label: "退换政策", href: "#" },
                { label: "隐私政策", href: "#" },
                { label: "用户协议", href: "#" },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-sm text-gray-500 hover:text-rose-600 transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-4 bg-gradient-to-b from-leaf-400 to-leaf-600 rounded-full" />
              快速链接
            </h4>
            <ul className="space-y-2.5">
              {[
                { label: "全部商品", href: "/products" },
                { label: "订阅计划", href: "/subscriptions" },
                { label: "我的订单", href: "/orders" },
                { label: "购物车", href: "/cart" },
                { label: "帮助中心", href: "#" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-gray-500 hover:text-rose-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-4 bg-gradient-to-b from-gold-400 to-gold-600 rounded-full" />
              联系我们
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-rose-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-rose-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-700 font-medium">客服热线</p>
                  <p className="text-sm text-gray-500">400-888-6666</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-leaf-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-leaf-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-700 font-medium">邮箱</p>
                  <p className="text-sm text-gray-500">hello@floral.cn</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-gold-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-gold-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-700 font-medium">门店地址</p>
                  <p className="text-sm text-gray-500">上海市静安区南京西路1788号</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-cream-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-gray-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-700 font-medium">营业时间</p>
                  <p className="text-sm text-gray-500">周一至周日 9:00 - 21:00</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-cream-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-400 flex items-center gap-1">
            © {new Date().getFullYear()} 花语时光 Floral Moments. Made with
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
            in Shanghai
          </p>
          <p className="text-xs text-gray-400">
            沪ICP备2024000000号-1 | 沪公网安备31010602000000号
          </p>
        </div>
      </div>
    </footer>
  );
}
