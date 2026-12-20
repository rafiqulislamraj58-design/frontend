import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import ShopLayout from "./components/ShopLayout";
import { Forbidden, NotFound, RequireAdmin, RequireAuth, Splash } from "./components/Guards";
import Home from "./pages/shop/Home";
import Products from "./pages/shop/Products";
import ProductDetail from "./pages/shop/ProductDetail";
import Cart from "./pages/shop/Cart";
import Checkout from "./pages/shop/Checkout";
import OrderSuccess from "./pages/shop/OrderSuccess";
import Orders from "./pages/shop/Orders";
import OrderDetail from "./pages/shop/OrderDetail";
import Account from "./pages/shop/Account";
import { Login, Register } from "./pages/shop/Auth";

// The admin panel is a separate chunk — customers never download it.
const AdminLayout = lazy(() => import("./components/AdminLayout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminOrders = lazy(() => import("./pages/admin/Orders"));
const AdminOrderDetail = lazy(() => import("./pages/admin/OrderDetail"));
const AdminProducts = lazy(() => import("./pages/admin/Products"));
const ProductForm = lazy(() => import("./pages/admin/ProductForm"));
const AdminCategories = lazy(() => import("./pages/admin/Categories"));
const AdminCustomers = lazy(() => import("./pages/admin/Customers"));
const AdminCustomerDetail = lazy(() => import("./pages/admin/Customers").then((m) => ({ default: m.AdminCustomerDetail })));
const AdminSettings = lazy(() => import("./pages/admin/Settings"));

const auth = (el) => <RequireAuth>{el}</RequireAuth>;

export default function App() {
  return (
    <Suspense fallback={<Splash />}>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={auth(<Cart />)} />
          <Route path="/checkout" element={auth(<Checkout />)} />
          <Route path="/order-success" element={auth(<OrderSuccess />)} />
          <Route path="/orders" element={auth(<Orders />)} />
          <Route path="/orders/:id" element={auth(<OrderDetail />)} />
          <Route path="/account" element={auth(<Account />)} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/403" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id" element={<ProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="customers/:id" element={<AdminCustomerDetail />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
