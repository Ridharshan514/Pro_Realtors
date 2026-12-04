import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Building2, Users, Eye, Mail, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface DashboardStats {
  totalProperties: number;
  activeListings: number;
  soldProperties: number;
  totalInquiries: number;
}

interface RecentProperty {
  id: string;
  title: string;
  location: string;
  created_at: string;
}

const STAGGER_DELAY = 0.1;

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({ totalProperties: 0, activeListings: 0, soldProperties: 0, totalInquiries: 0 });
  const [recentProperties, setRecentProperties] = useState<RecentProperty[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [propertiesRes, inquiriesRes, recentRes] = await Promise.all([
        supabase.from("properties").select("id, is_sold", { count: "exact" }),
        supabase.from("contact_inquiries").select("id", { count: "exact" }),
        supabase.from("properties").select("id, title, location, created_at").order("created_at", { ascending: false }).limit(5),
      ]);

      const allProps = propertiesRes.data || [];
      const totalProperties = propertiesRes.count || allProps.length;
      const soldCount = allProps.filter((p) => p.is_sold).length;
      const activeListings = totalProperties - soldCount;
      const totalInquiries = inquiriesRes.count || 0;

      setStats({ totalProperties, activeListings, soldProperties: soldCount, totalInquiries });
      setRecentProperties(recentRes.data || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  const statCards = [
    { title: "Total Properties", value: stats.totalProperties, icon: Building2 },
    { title: "Active Listings", value: stats.activeListings, icon: Eye },
    { title: "Sold / Rented", value: stats.soldProperties, icon: Building2 },
    { title: "Total Inquiries", value: stats.totalInquiries, icon: Mail },
  ];

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  return (
    <div className="w-full">
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome back, Super Admin</h2>
        <p className="text-muted-foreground mt-1">Here is the overview of your real estate platform today.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-muted-foreground" /></div>
      ) : (
      <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * STAGGER_DELAY, duration: 0.5 }}
            className="bg-white p-6 rounded-2xl border border-muted shadow-sm flex flex-col"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50">
                <stat.icon size={20} className="text-amber-500" />
              </div>
            </div>
            <h3 className="text-3xl font-extrabold text-foreground mb-1">{stat.value}</h3>
            <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 4 * STAGGER_DELAY, duration: 0.5 }}
        className="bg-background rounded-2xl border border-muted shadow-sm p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-foreground">Recently Added Properties</h3>
        </div>
        <div className="space-y-4">
          {recentProperties.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">No properties yet</p>
          )}
          {recentProperties.map((prop) => (
            <div key={prop.id} className="flex items-center gap-4 p-3 hover:bg-secondary rounded-xl transition-colors border border-transparent hover:border-muted">
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0 border border-muted">
                <Building2 size={16} className="text-foreground/60" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground truncate">{prop.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{prop.location}</p>
              </div>
              <span className="text-xs font-bold text-muted-foreground whitespace-nowrap">{timeAgo(prop.created_at)}</span>
            </div>
          ))}
        </div>
      </motion.div>
      </>
      )}
    </div>
  );
}
