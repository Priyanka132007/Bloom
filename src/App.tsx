import React from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { BloomProvider } from "./context/BloomContext";
import { MainLayout } from "./layouts/MainLayout";
import { HomePage } from "./pages/HomePage";
import { FlowerGardenPage } from "./pages/FlowerGardenPage";
import { FlowerDetailPage } from "./pages/FlowerDetailPage";
import { BouquetsPage } from "./pages/BouquetsPage";
import { FloristsPage } from "./pages/FloristsPage";
import { FloristDetailPage } from "./pages/FloristDetailPage";
import { BouquetStudioPage } from "./pages/BouquetStudioPage";
import { BouquetReviewPage } from "./pages/BouquetReviewPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { WishlistPage } from "./pages/WishlistPage";
import { SearchPage } from "./pages/SearchPage";
import { AccountPage } from "./pages/AccountPage";
import {
  AboutPage,
  ContactPage,
  DeliveryInfoPage,
  FaqPage,
  NotFoundPage,
  PrivacyPage,
  TermsPage,
} from "./pages/InfoPages";

export default function App() {
  return (
    <BloomProvider>
      <HashRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="flowers" element={<FlowerGardenPage />} />
            <Route path="flowers/:slug" element={<FlowerDetailPage />} />
            <Route path="bouquets" element={<BouquetsPage />} />
            <Route path="florists" element={<FloristsPage />} />
            <Route path="florists/:slug" element={<FloristDetailPage />} />
            <Route path="bouquet-studio" element={<BouquetStudioPage />} />
            <Route path="bouquet-review" element={<BouquetReviewPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="wishlist" element={<WishlistPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="faq" element={<FaqPage />} />
            <Route path="delivery-information" element={<DeliveryInfoPage />} />
            <Route path="privacy" element={<PrivacyPage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </BloomProvider>
  );
}
