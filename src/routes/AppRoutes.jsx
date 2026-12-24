import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import AccountLayout from "@/layouts/AccountLayout";
import MainLayout from "@/layouts/MainLayout";
import { GuestRoute, ProtectedRoute } from "./guards";

// Every page is its own chunk (code splitting)
const Home = lazy(() => import("@/pages/Home"));
const Shop = lazy(() => import("@/pages/Shop"));
const ProductDetail = lazy(() => import("@/pages/ProductDetail"));
const Cart = lazy(() => import("@/pages/Cart"));
const Wishlist = lazy(() => import("@/pages/Wishlist"));
const Checkout = lazy(() => import("@/pages/Checkout"));
const OrderSuccess = lazy(() => import("@/pages/OrderSuccess"));
const PaymentFailed = lazy(() => import("@/pages/PaymentFailed"));
const TrackOrder = lazy(() => import("@/pages/TrackOrder"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const Login = lazy(() => import("@/pages/auth/Login"));
const Register = lazy(() => import("@/pages/auth/Register"));
const VerifyOtp = lazy(() => import("@/pages/auth/VerifyOtp"));
const ForgotPassword = lazy(() => import("@/pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/auth/ResetPassword"));

const Profile = lazy(() => import("@/pages/account/Profile"));
const Orders = lazy(() => import("@/pages/account/Orders"));
const OrderDetail = lazy(() => import("@/pages/account/OrderDetail"));
const Addresses = lazy(() => import("@/pages/account/Addresses"));
const ChangePassword = lazy(() => import("@/pages/account/ChangePassword"));

const About = lazy(() => import("@/pages/info/About"));
const Contact = lazy(() => import("@/pages/info/Contact"));
const Faq = lazy(() => import("@/pages/info/Faq"));
const CareGuide = lazy(() => import("@/pages/info/CareGuide"));
const Policy = lazy(() => import("@/pages/info/Policy"));

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="search" element={<Shop />} />
        <Route path="category/:slug" element={<Shop />} />
        <Route path="product/:slug" element={<ProductDetail />} />
        <Route path="cart" element={<Cart />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="track-order" element={<TrackOrder />} />

        <Route element={<GuestRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="verify-otp" element={<VerifyOtp />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="checkout" element={<Checkout />} />
          <Route path="order/success/:id" element={<OrderSuccess />} />
          <Route path="payment/failed" element={<PaymentFailed />} />
          <Route path="account" element={<AccountLayout />}>
            <Route index element={<Profile />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="wishlist" element={<Wishlist embedded />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="change-password" element={<ChangePassword />} />
          </Route>
        </Route>

        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<Faq />} />
        <Route path="jewellery-care" element={<CareGuide />} />
        <Route path="privacy-policy" element={<Policy page="privacy" />} />
        <Route path="terms" element={<Policy page="terms" />} />
        <Route path="shipping-policy" element={<Policy page="shipping" />} />
        <Route path="return-policy" element={<Policy page="returns" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
