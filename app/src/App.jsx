import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Navbar, Footer, CartDrawer, Customizer } from "./components/Common";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Checkout from "./pages/Checkout";
import Order from "./pages/Order";
import Rewards from "./pages/Rewards";
import Locations from "./pages/Locations";
import Account from "./pages/Account";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

const Admin = lazy(() => import("./pages/admin/Admin"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [cart, setCart] = useState(false);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  useEffect(() => {
    setCart(false);
  }, [pathname]);
  useEffect(() => {
    const open = () => setCart(true);
    window.addEventListener("corretto:bag", open);
    return () => window.removeEventListener("corretto:bag", open);
  }, []);
  return (
    <>
      <ScrollToTop />
      {!isAdmin && <Navbar onCart={() => setCart(true)} />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<Order />} />
          <Route path="/rewards" element={<Rewards />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/account" element={<Account />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin/*" element={<Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-espresso text-crema">Loading…</div>}><Admin /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      <CartDrawer open={cart} onClose={() => setCart(false)} />
      <Customizer />
    </>
  );
}
