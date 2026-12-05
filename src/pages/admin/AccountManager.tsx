import { useState, useEffect } from "react";
import { Shield, UserPlus, CheckCircle2, XCircle, X, Trash2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface AdminUser {
  user_id: string;
  role: "admin" | "super_admin";
  email?: string;
}

export default function AccountManager() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "super_admin">("admin");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const fetchAdmins = async () => {
    setLoading(true);
    const { data: session } = await supabase.auth.getSession();
    setCurrentUserId(session?.session?.user?.id || null);

    const { data, error } = await supabase.from("user_roles").select("*");
    if (error) {
      toast.error("Failed to load users");
      setLoading(false);
      return;
    }

    // We can't query auth.users directly, so we show user_id and role
    const users: AdminUser[] = (data || []).map((r: { user_id: string; role: "admin" | "super_admin" }) => ({
      user_id: r.user_id,
      role: r.role,
    }));

    setAdmins(users);
    setLoading(false);
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newPassword) return;
    setCreating(true);

    try {
      // Use edge function to create admin user
      const { data, error } = await supabase.functions.invoke("create-admin", {
        body: { email: newEmail, password: newPassword, role: newRole },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast.success(`Admin account created for ${newEmail}`);
      setIsAddOpen(false);
      setNewEmail("");
      setNewPassword("");
      setNewRole("admin");
      fetchAdmins();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create admin";
      toast.error(message);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteAdmin = async (userId: string) => {
    if (userId === currentUserId) {
      toast.error("You cannot remove your own access");
      return;
    }
    if (!window.confirm("Remove this admin's access?")) return;

    const { error } = await supabase.from("user_roles").delete().eq("user_id", userId);
    if (error) {
      toast.error("Failed to remove: " + error.message);
      return;
    }
    toast.success("Admin access removed");
    fetchAdmins();
  };

  const inputClass = "w-full px-4 py-3 bg-secondary rounded-xl border border-transparent focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 outline-none transition-all font-medium";

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">User Management</h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-amber-500/10 text-amber-600 border border-amber-500/20">Super Admin Only</span>
          </div>
          <p className="text-muted-foreground">Manage administrative access to the portal.</p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold tracking-wide text-sm text-white transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg, #f5c518, #e8a000)" }}
        >
          <UserPlus size={18} />
          Create Admin
        </button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-muted shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
            <Shield size={24} className="text-amber-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Admins</p>
            <p className="text-2xl font-extrabold text-foreground">{admins.length}</p>
          </div>
        </div>
      </div>

      {/* Admin Table */}
      <div className="bg-white rounded-2xl border border-muted shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={24} className="animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-muted bg-secondary/50">
                  <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap">User ID</th>
                  <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap">Role</th>
                  <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap">Status</th>
                  <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-muted/50 text-sm">
                {admins.map((user) => (
                  <tr key={user.user_id} className="hover:bg-secondary/30 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-foreground shadow-sm border border-muted">
                          {user.role === "super_admin" ? "SA" : "A"}
                        </div>
                        <div>
                          <p className="font-bold text-foreground leading-tight font-mono text-xs">{user.user_id.slice(0, 8)}...</p>
                          {user.user_id === currentUserId && (
                            <span className="text-[10px] text-amber-600 font-bold">You</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border ${
                        user.role === "super_admin" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-secondary text-foreground/70 border-muted"
                      }`}>
                        {user.role === "super_admin" ? "Super Admin" : "Admin"}
                      </span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-green-500" />
                        <span className="font-medium text-foreground/80">Active</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {user.user_id !== currentUserId && (
                        <button
                          onClick={() => handleDeleteAdmin(user.user_id)}
                          className="p-2 text-foreground/50 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove admin access"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {admins.length === 0 && (
                  <tr><td colSpan={4} className="py-12 text-center text-muted-foreground">No admin users found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Admin Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsAddOpen(false)}
              className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
            />
            <div className="fixed inset-0 z-[60] overflow-y-auto p-4 sm:p-6">
              <div className="flex min-h-full items-start justify-center sm:items-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="relative w-full max-w-md bg-background rounded-2xl shadow-2xl overflow-hidden border border-muted flex flex-col max-h-[calc(100vh-2rem)] sm:max-h-[calc(100vh-3rem)]"
                >
                  <div className="flex items-center justify-between p-5 border-b border-muted bg-secondary/30 shrink-0">
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                      <Shield size={18} className="text-amber-500" /> Create New Admin
                    </h3>
                    <button onClick={() => setIsAddOpen(false)} className="p-2 hover:bg-muted rounded-full text-foreground/50 transition-colors"><X size={18} /></button>
                  </div>

                  <div className="p-5 overflow-y-auto flex-1 min-h-0">
                    <form id="add-admin-form" onSubmit={handleCreateAdmin} className="space-y-5">
                      <div>
                        <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Email Address</label>
                        <input required type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="admin@prorealtors.com" className={inputClass} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Password</label>
                        <input required type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 8 characters" minLength={8} className={inputClass} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Role</label>
                        <select required value={newRole} onChange={(e) => setNewRole(e.target.value as "admin" | "super_admin")} className={`${inputClass} appearance-none`}>
                          <option value="admin">Administrator (Manage Properties)</option>
                          <option value="super_admin">Super Admin (Full System Access)</option>
                        </select>
                      </div>
                    </form>
                  </div>

                  <div className="p-5 border-t border-muted bg-secondary/30 flex justify-end gap-3 shrink-0">
                    <button onClick={() => setIsAddOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-sm text-foreground/60 hover:text-foreground hover:bg-muted transition-colors">Cancel</button>
                    <button type="submit" form="add-admin-form" disabled={creating}
                      className="px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-2 disabled:opacity-50"
                      style={{ background: "linear-gradient(135deg, #f5c518, #e8a000)" }}
                    >
                      {creating ? <><Loader2 size={16} className="animate-spin" /> Creating...</> : "Create Admin"}
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
