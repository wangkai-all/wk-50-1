import { useState } from "react";
import {
  Flower2,
  ShoppingCart,
  User,
  UserRound,
  Bike,
  Shield,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

export type UserRole = "customer" | "florist" | "rider" | "admin";

interface NavbarProps {
  cartItemCount?: number;
  currentRole?: UserRole;
  onRoleChange?: (role: UserRole) => void;
}

const navItems = [
  { label: "首页", path: "/" },
  { label: "商品", path: "/products" },
  { label: "订阅", path: "/subscriptions" },
  { label: "订单", path: "/orders" },
];

const roleOptions: { value: UserRole; label: string; icon: typeof User }[] = [
  { value: "customer", label: "用户", icon: User },
  { value: "florist", label: "花艺师", icon: UserRound },
  { value: "rider", label: "骑手", icon: Bike },
  { value: "admin", label: "管理员", icon: Shield },
];

export default function Navbar({
  cartItemCount = 0,
  currentRole = "customer",
  onRoleChange,
}: NavbarProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const currentRoleOption =
    roleOptions.find((r) => r.value === currentRole) || roleOptions[0];
  const RoleIcon = currentRoleOption.icon;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-soft border-b border-cream-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center shadow-soft group-hover:shadow-hover transition-shadow">
              <Flower2 className="w-6 h-6 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-serif font-bold text-gray-800 leading-tight">
                花语时光
              </h1>
              <p className="text-xs text-gray-400 leading-tight">
                Floral Moments
              </p>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "px-5 py-2 rounded-full text-sm font-medium transition-all duration-300",
                    isActive
                      ? "bg-rose-100 text-rose-600"
                      : "text-gray-600 hover:text-rose-600 hover:bg-rose-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <Link
              to="/cart"
              className="relative p-2.5 rounded-full bg-cream-50 hover:bg-rose-50 transition-colors group"
            >
              <ShoppingCart className="w-5 h-5 text-gray-600 group-hover:text-rose-600 transition-colors" />
              {cartItemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1.5 bg-gradient-to-r from-rose-500 to-rose-600 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-soft">
                  {cartItemCount > 99 ? "99+" : cartItemCount}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-gradient-to-r from-leaf-50 to-leaf-100 hover:from-leaf-100 hover:to-leaf-200 transition-all group"
              >
                <RoleIcon className="w-4 h-4 text-leaf-600" />
                <span className="hidden sm:inline text-sm font-medium text-leaf-700">
                  {currentRoleOption.label}
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-leaf-600 transition-transform duration-300",
                    roleDropdownOpen && "rotate-180"
                  )}
                />
              </button>

              {roleDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setRoleDropdownOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-44 bg-white rounded-2xl shadow-card border border-cream-200 py-2 z-20 animate-scale-in">
                    {roleOptions.map((option) => {
                      const OptionIcon = option.icon;
                      const isSelected = option.value === currentRole;
                      return (
                        <button
                          key={option.value}
                          onClick={() => {
                            onRoleChange?.(option.value);
                            setRoleDropdownOpen(false);
                          }}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors",
                            isSelected
                              ? "bg-leaf-50 text-leaf-700"
                              : "text-gray-600 hover:bg-cream-50 hover:text-gray-800"
                          )}
                        >
                          <OptionIcon className="w-4 h-4" />
                          {option.label}
                          {isSelected && (
                            <span className="ml-auto w-2 h-2 rounded-full bg-leaf-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <button
              className="md:hidden p-2.5 rounded-full bg-cream-50 hover:bg-rose-50 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-gray-600" />
              ) : (
                <Menu className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-cream-200 animate-slide-up">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "px-4 py-3 rounded-xl text-sm font-medium transition-all",
                      isActive
                        ? "bg-rose-100 text-rose-600"
                        : "text-gray-600 hover:bg-rose-50"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
