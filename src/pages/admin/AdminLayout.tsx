import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { motion, AnimatePresence } from "framer-motion";
import { Home, LayoutDashboard, Building2, Users, Settings, LogOut, Menu, X, Bell, Mail, FileSignature } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_BASE_PATH } from "@/lib/config";

const logo = "/logo.png";

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAdmin = async (session: Session | null) => {
      if (!session) {
        setSession(null);
        setLoading(false);
        navigate(`${ADMIN_BASE_PATH}/login`);
        return;
      }
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id);
      const isAdmin = roles?.some((r: { role: string }) => r.role === "admin" || r.role === "super_admin");
      if (!isAdmin) {
        await supabase.auth.signOut();
        setSession(null);
        setLoading(false);
        navigate(`${ADMIN_BASE_PATH}/login`);
        return;
      }
      setSession(session);
      setLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer Supabase calls to avoid deadlock inside the auth callback
      setTimeout(() => verifyAdmin(session), 0);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      verifyAdmin(session);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const currentPath = location.pathname;
  
  const navLinks = [
    { label: "Dashboard", href: `${ADMIN_BASE_PATH}/dashboard`, icon: LayoutDashboard },
    { label: "Properties", href: `${ADMIN_BASE_PATH}/properties`, icon: Building2 },
    { label: "Inquiries", href: `${ADMIN_BASE_PATH}/inquiries`, icon: Mail },
    { label: "Agreements", href: `${ADMIN_BASE_PATH}/agreements`, icon: FileSignature },
    { label: "User Management", href: `${ADMIN_BASE_PATH}/users`, icon: Users },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate(`${ADMIN_BASE_PATH}/login`);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#fbfbfb]"><p className="text-muted-foreground">Loading...</p></div>;
  }

  if (!session) return null;

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-muted z-50">
      <div className="p-6 h-[80px] flex items-center border-b border-muted/50 shrink-0">
        <Link to="/" className="flex items-center gap-3 w-full justify-between group">
          <img src={logo} alt="Pro Realtors" className="h-8 object-contain" />
          <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-secondary p-1.5 rounded-md">
            <Home size={14} className="text-foreground/50" />
          </div>
        </Link>
      </div>
      
      <div className="flex-1 py-8 px-4 flex flex-col gap-2 overflow-y-auto">
        <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest pl-3 mb-2">Main Menu</p>
        
        {navLinks.map((link) => {
          const isActive = currentPath.startsWith(link.href);
          return (
            <Link
              key={link.label}
              to={link.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-300 relative ${
                isActive 
                  ? "text-amber-700 bg-amber-50" 
                  : "text-foreground/80 hover:text-foreground hover:bg-secondary"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-nav-indicator"
                  className="absolute left-0 top-[10%] bottom-[10%] w-1 rounded-r-full"
                  style={{ background: "linear-gradient(180deg, #f5c518, #e8a000)" }}
                />
              )}
              <link.icon size={18} className={isActive ? "text-amber-500" : "text-foreground/60"} />
              {link.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 shrink-0 border-t border-muted/50">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl font-bold text-sm text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut size={18} className="text-red-500" />
          Log Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#fbfbfb]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-64 hidden lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed inset-y-0 left-0 w-72 z-50 lg:hidden shadow-2xl"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen relative overflow-x-hidden">
        {/* Top Header */}
        <header className="h-[80px] bg-white border-b border-muted/50 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 rounded-xl text-foreground/60 hover:bg-secondary lg:hidden transition-colors"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-bold text-foreground capitalize hidden sm:block">
              {currentPath.split("/").pop() || "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button className="relative p-2 rounded-xl text-foreground/50 hover:text-foreground hover:bg-secondary transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full border border-white" style={{ background: "linear-gradient(135deg, #f5c518, #e8a000)" }} />
            </button>
            
            <div className="h-8 w-px bg-muted hidden sm:block" />
            
            <div className="flex items-center gap-3 hover:bg-secondary py-1.5 px-3 rounded-full cursor-pointer transition-colors -mr-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white shadow-sm"
                style={{ background: "linear-gradient(135deg, #2a2a2a, #1a1a1a)" }}
              >
                SA
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-bold text-foreground leading-none">Super Admin</p>
                <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mt-1 leading-none">Owner</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 sm:p-8 w-full max-w-[1400px] mx-auto overflow-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
