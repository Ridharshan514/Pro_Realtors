import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import Index from "./pages/Index";
import Company from "./pages/Company";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Inquiry from "./pages/Inquiry";
import ListProperty from "./pages/ListProperty";
import Landing from "./pages/Landing";
import PropertyAcquiringAgreement from "./pages/PropertyAcquiringAgreement";
import Unsubscribe from "./pages/Unsubscribe";
import FloatingContactButton from "./components/FloatingContactButton";
import MobileBottomNav from "./components/MobileBottomNav";

// Admin
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
// Stubs for next steps
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProperties from "./pages/admin/PropertiesManager";
import AdminUsers from "./pages/admin/AccountManager";
import InquiriesManager from "./pages/admin/InquiriesManager";
import AdminAgreements from "./pages/admin/AgreementsManager";
import { ADMIN_BASE_PATH } from "./lib/config";

const queryClient = new QueryClient();

const SiteFloatingControls = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith("/agreement/")) return null;
  return (
    <>
      <FloatingContactButton />
      <MobileBottomNav />
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Main Website Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/company" element={<Company />} />
          <Route path="/properties" element={<Properties />} />
          <Route path="/property/:id" element={<PropertyDetails />} />
          <Route path="/inquire/:id" element={<Inquiry />} />
          <Route path="/list-property" element={<ListProperty />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/agreement/:id?" element={<PropertyAcquiringAgreement />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />

          {/* Admin Portal Routes */}
          <Route path={`${ADMIN_BASE_PATH}/login`} element={<AdminLogin />} />
          <Route path={ADMIN_BASE_PATH} element={<AdminLayout />}>
            <Route index element={<Navigate to={`${ADMIN_BASE_PATH}/dashboard`} replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="properties" element={<AdminProperties />} />
            <Route path="inquiries" element={<InquiriesManager />} />
            <Route path="agreements" element={<AdminAgreements />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
        <SiteFloatingControls />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
