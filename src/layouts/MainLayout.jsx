import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { EmblemDefs, Spinner } from "@/components/common";
import { Announcement, Footer, Header, MiniCart, MobileNav, ScrollManager, SearchOverlay, Toast } from "@/components/layout";

/** Storefront shell: header, page content, footer and global overlays. */
export default function MainLayout() {
  return (
    <>
      <EmblemDefs />
      <ScrollManager />
      <a href="#main" className="skip-link">Skip to content</a>
      <Announcement />
      <Header />
      <main id="main">
        <Suspense fallback={<div className="page-loading"><Spinner /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <MobileNav />
      <SearchOverlay />
      <MiniCart />
      <Toast />
    </>
  );
}
