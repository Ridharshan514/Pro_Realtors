import { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function FloatingContactButton() {
  const navigate = useNavigate();
  const [showTooltip, setShowTooltip] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowTooltip(false), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <div className="fixed bottom-8 right-8 z-[100] hidden md:flex flex-col items-end gap-3">
        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="bg-white border border-muted shadow-2xl px-6 py-3 rounded-2xl relative mr-2"
            >
              <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-r border-t border-muted rotate-45" />
              <p className="text-xs font-black uppercase tracking-widest text-[#1a1200] whitespace-nowrap">
                Send Us a <span className="text-amber-600">Message</span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => navigate("/list-property")}
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          className="w-16 h-16 rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(232,160,0,0.4)] border-none relative group overflow-hidden"
          style={{ background: "linear-gradient(135deg, #f5c518, #e8a000)" }}
        >
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <MessageSquare size={28} className="text-[#1a1200] relative z-10" />
        </motion.button>
      </div>
    </>
  );
}
