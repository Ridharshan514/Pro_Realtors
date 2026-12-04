import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Key } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ADMIN_BASE_PATH } from "@/lib/config";
import { toast } from "sonner";

const logo = "/logo.png";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    navigate(`${ADMIN_BASE_PATH}/dashboard`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa] noise-bg relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-[80px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md bg-white p-10 rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.05)] border border-muted z-10"
      >
        <div className="flex flex-col items-center mb-8 text-center">
          <Link to="/">
            <img src={logo} alt="Pro Realtors" className="h-14 mb-6 object-contain cursor-pointer transition-transform hover:scale-105" />
          </Link>
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mb-4">
            <Key size={24} className="text-amber-500" />
          </div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Admin Portal</h2>
          <p className="text-sm text-muted-foreground mt-2 font-medium">Secure access for staff and super admins.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="text-xs font-bold text-foreground/70 uppercase tracking-widest mb-2 block">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-secondary rounded-xl border border-transparent focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 outline-none transition-all duration-300 font-medium text-foreground placeholder-muted-foreground"
              placeholder="admin@prorealtors.com"
              required
            />
          </div>
          <div>
            <div className="flex justify-between items-end mb-2">
              <label className="text-xs font-bold text-foreground/70 uppercase tracking-widest block">Password</label>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-secondary rounded-xl border border-transparent focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 outline-none transition-all duration-300 font-medium text-foreground placeholder-muted-foreground"
              placeholder="••••••••"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold uppercase tracking-widest text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] mt-4 disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #f5c518, #e8a000)",
              boxShadow: "0 8px 24px rgba(232,160,0,0.3)",
              color: "#1a1200",
            }}
          >
            {loading ? "Signing in..." : "Authenticate"}
          </button>
        </form>
        
        <p className="text-xs text-center text-muted-foreground mt-8 font-medium">
          Protected area. Unauthorized access is strictly prohibited.
        </p>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
