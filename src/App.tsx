import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import ProductDetail from "@/pages/ProductDetail";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Orders from "@/pages/Orders";
import OrderDetail from "@/pages/OrderDetail";
import Subscription from "@/pages/Subscription";
import FloristDashboard from "@/pages/FloristDashboard";
import RiderDashboard from "@/pages/RiderDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminProducts from "@/pages/AdminProducts";
import AdminInventory from "@/pages/AdminInventory";
import AdminOrders from "@/pages/AdminOrders";
import AdminSubstitution from "@/pages/AdminSubstitution";
import AdminSubscription from "@/pages/AdminSubscription";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/products" element={<Home />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/subscriptions" element={<Subscription />} />
        <Route path="/florist/dashboard" element={<FloristDashboard />} />
        <Route path="/rider/dashboard" element={<RiderDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/inventory" element={<AdminInventory />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/substitution" element={<AdminSubstitution />} />
        <Route path="/admin/subscription" element={<AdminSubscription />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Router>
  );
}
