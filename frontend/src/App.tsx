import React, { Suspense, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { BrandProvider } from './contexts/BrandContext';
import { CartProvider } from './contexts/CartContext';
import { ToastProvider } from './contexts/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import { InquiryModal } from './components/InquiryModal';

// Lazy-loaded pages for optimal bundle splitting & fast first paint
const HomePage = React.lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const CollectionsPage = React.lazy(() =>
  import('./pages/CollectionsPage').then((m) => ({ default: m.CollectionsPage }))
);
const ProductDetailPage = React.lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CartPage = React.lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })));
const BookAppointmentPage = React.lazy(() =>
  import('./pages/BookAppointmentPage').then((m) => ({ default: m.BookAppointmentPage }))
);
const InquirePage = React.lazy(() =>
  import('./pages/InquirePage').then((m) => ({ default: m.InquirePage }))
);
const StoresPage = React.lazy(() =>
  import('./pages/StoresPage').then((m) => ({ default: m.StoresPage }))
);
const LoginPage = React.lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.LoginPage }))
);
const AccountPage = React.lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.AccountPage }))
);
const WishlistPage = React.lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.WishlistPage }))
);
const NotFoundPage = React.lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.NotFoundPage }))
);

// Lazy-loaded Admin Dashboard chunk (zero admin JS shipped to regular shoppers)
const AdminLayout = React.lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminOverview = React.lazy(() =>
  import('./pages/admin/AdminOverview').then((m) => ({ default: m.AdminOverview }))
);
const AdminProducts = React.lazy(() =>
  import('./pages/admin/AdminProducts').then((m) => ({ default: m.AdminProducts }))
);
const AdminInquiries = React.lazy(() =>
  import('./pages/admin/AdminInquiries').then((m) => ({ default: m.AdminInquiries }))
);
const AdminAppointments = React.lazy(() =>
  import('./pages/admin/AdminAppointmentsOrders').then((m) => ({ default: m.AdminAppointments }))
);
const AdminOrders = React.lazy(() =>
  import('./pages/admin/AdminAppointmentsOrders').then((m) => ({ default: m.AdminOrders }))
);
const AdminCampaigns = React.lazy(() =>
  import('./pages/admin/AdminCampaigns').then((m) => ({ default: m.AdminCampaigns }))
);
const AdminSettings = React.lazy(() =>
  import('./pages/admin/AdminSettings').then((m) => ({ default: m.AdminSettings }))
);

const PageLoader = () => (
  <div className="flex min-h-[50vh] items-center justify-center bg-white">
    <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#81D8D0] border-t-black" />
  </div>
);

const StorefrontShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header onOpenConcierge={() => setConciergeOpen(true)} />
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>{children}</Suspense>
      </main>
      <ConciergeDrawer
        open={conciergeOpen}
        onOpen={() => setConciergeOpen(true)}
        onClose={() => setConciergeOpen(false)}
        onOpenInquiry={() => setInquiryOpen(true)}
      />
      <InquiryModal open={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrandProvider>
          <AuthProvider>
            <CartProvider>
              <BrowserRouter>
                <Routes>
                  {/* Admin Dashboard Routes */}
                  <Route
                    path="/admin"
                    element={
                      <Suspense fallback={<PageLoader />}>
                        <AdminLayout />
                      </Suspense>
                    }
                  >
                    <Route index element={<AdminOverview />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="inquiries" element={<AdminInquiries />} />
                    <Route path="appointments" element={<AdminAppointments />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="campaigns" element={<AdminCampaigns />} />
                    <Route path="settings" element={<AdminSettings />} />
                  </Route>

                  {/* Public Storefront Routes */}
                  <Route path="/" element={<StorefrontShell><HomePage /></StorefrontShell>} />
                  <Route path="/collections" element={<StorefrontShell><CollectionsPage /></StorefrontShell>} />
                  <Route path="/product/:slug" element={<StorefrontShell><ProductDetailPage /></StorefrontShell>} />
                  <Route path="/cart" element={<StorefrontShell><CartPage /></StorefrontShell>} />
                  <Route path="/book-appointment" element={<StorefrontShell><BookAppointmentPage /></StorefrontShell>} />
                  <Route path="/inquire" element={<StorefrontShell><InquirePage /></StorefrontShell>} />
                  <Route path="/stores" element={<StorefrontShell><StoresPage /></StorefrontShell>} />
                  <Route path="/login" element={<StorefrontShell><LoginPage /></StorefrontShell>} />
                  <Route path="/account" element={<StorefrontShell><AccountPage /></StorefrontShell>} />
                  <Route path="/wishlist" element={<StorefrontShell><WishlistPage /></StorefrontShell>} />
                  <Route path="*" element={<StorefrontShell><NotFoundPage /></StorefrontShell>} />
                </Routes>
              </BrowserRouter>
            </CartProvider>
          </AuthProvider>
        </BrandProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
