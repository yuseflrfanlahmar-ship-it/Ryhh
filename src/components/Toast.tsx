import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, Sparkles } from 'lucide-react';
import { NotificationItem } from '../types';

export default function Toast() {
  const [notification, setNotification] = useState<NotificationItem | null>(null);

  useEffect(() => {
    const handleNewNotif = (e: Event) => {
      const customEvent = e as CustomEvent<NotificationItem>;
      if (customEvent.detail) {
        setNotification(customEvent.detail);
        
        // Auto dismiss after 6 seconds
        setTimeout(() => {
          setNotification(null);
        }, 6000);
      }
    };

    window.addEventListener('mosque_new_notification', handleNewNotif);
    return () => window.removeEventListener('mosque_new_notification', handleNewNotif);
  }, []);

  if (!notification) return null;

  return (
    <AnimatePresence>
      <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 z-50 max-w-sm">
        <motion.div
          id="notif-toast"
          className="bg-slate-900 text-white border border-emerald-500/30 p-4 rounded-2xl shadow-[0_15px_40px_rgba(4,120,87,0.3)] flex gap-3 relative overflow-hidden"
          initial={{ x: 100, y: -50, opacity: 0 }}
          animate={{ x: 0, y: 0, opacity: 1 }}
          exit={{ x: 100, y: -50, opacity: 0 }}
          transition={{ type: 'spring', damping: 18 }}
        >
          {/* Subtle green ambient backing */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />

          {/* Icon */}
          <div className="w-10 h-10 rounded-full bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center flex-shrink-0 text-amber-400">
            <Bell className="w-5 h-5 animate-swing" />
          </div>

          {/* Content */}
          <div className="flex-1 text-right">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <h4 className="text-sm font-bold text-amber-100">{notification.title}</h4>
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {notification.body}
            </p>
          </div>

          {/* Dismiss Close */}
          <button
            id="btn-dismiss-toast"
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
