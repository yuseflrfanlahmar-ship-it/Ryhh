import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User as UserIcon, ShieldAlert, CheckCircle, Info } from 'lucide-react';
import { db } from '../db';
import { User } from '../types';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export default function AuthModal({ onClose, onLoginSuccess }: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleDemoFill = (type: 'admin' | 'user') => {
    if (type === 'admin') {
      setEmail('yuseflrfanlahmar@gmail.com');
      setPassword('admin123');
      setName('المشرف يوسف الأحمر');
    } else {
      setEmail('student123@gmail.com');
      setPassword('student123');
      setName('طالب العلم عبد الله');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('الرجاء إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    if (isRegistering && !name) {
      setError('الرجاء إدخال الاسم الكريم.');
      return;
    }

    // Determine admin privileges
    const isAdmin = email.trim().toLowerCase() === 'yuseflrfanlahmar@gmail.com';

    const mockUser: User = {
      uid: `user-${Date.now()}`,
      email: email.trim().toLowerCase(),
      displayName: name || (isAdmin ? 'المشرف العام' : email.split('@')[0]),
      isAdmin: isAdmin
    };

    // Save into database state
    db.setCurrentUser(mockUser);
    setSuccess(isAdmin ? 'تم تسجيل الدخول كمشرف بنجاح! جاري تحويلك...' : 'تم تسجيل الدخول بنجاح! أهلاً بك.');
    
    setTimeout(() => {
      onLoginSuccess(mockUser);
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
        <motion.div
          id="auth-modal"
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(4,120,87,0.25)] border border-emerald-500/10"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', duration: 0.5 }}
        >
          {/* Header Banner */}
          <div className="bg-islamic-grad text-white px-6 py-8 text-center relative islamic-pattern">
            <button
              id="btn-close-auth"
              onClick={onClose}
              className="absolute top-4 right-4 hover:bg-white/10 p-1.5 rounded-full transition"
            >
              <X className="w-5 h-5 text-emerald-200" />
            </button>

            <span className="text-3xl mb-3 block">🕌</span>
            <h2 className="text-xl font-bold text-amber-100 font-serif">حلقات مسجد الفجير</h2>
            <p className="text-xs text-emerald-200 mt-1.5 font-light">
              {isRegistering ? 'إنشاء حساب جديد لطلب العلم والمتابعة' : 'تسجيل الدخول لمتابعة حفظك وتفضيلاتك'}
            </p>
          </div>

          <div className="p-6">
            {/* Status alerts */}
            {error && (
              <motion.div
                className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-xs rounded-xl border border-red-100 dark:border-red-900 flex items-start gap-2"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div
                className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl border border-emerald-100 dark:border-emerald-900 flex items-start gap-2"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{success}</span>
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegistering && (
                <div className="relative">
                  <UserIcon className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    id="input-name"
                    type="text"
                    placeholder="الاسم الكريم (مثال: عبد الرحمن)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm outline-none transition"
                  />
                </div>
              )}

              <div className="relative">
                <Mail className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  id="input-email"
                  type="email"
                  placeholder="البريد الإلكتروني"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm outline-none transition"
                />
              </div>

              <div className="relative">
                <Lock className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  id="input-password"
                  type="password"
                  placeholder="كلمة المرور"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm outline-none transition"
                />
              </div>

              <button
                id="btn-auth-submit"
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/15 hover:shadow-emerald-600/25 transition transform active:scale-95 text-sm"
              >
                {isRegistering ? 'إنشاء حساب طالب علم' : 'دخول'}
              </button>
            </form>

            {/* Quick Demo Fills Helper */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 block mb-2.5 flex items-center gap-1">
                <Info className="w-3.5 h-3.5" /> تجربة سريعة للتطبيق:
              </span>
              <div className="flex gap-2">
                <button
                  id="btn-fill-admin"
                  type="button"
                  onClick={() => handleDemoFill('admin')}
                  className="flex-1 py-2 px-3 text-xs bg-amber-50 dark:bg-amber-950/20 hover:bg-amber-100 text-amber-700 border border-amber-200 dark:border-amber-900/50 rounded-xl font-medium transition"
                >
                  الدخول كمشرف التطبيق 👑
                </button>
                <button
                  id="btn-fill-user"
                  type="button"
                  onClick={() => handleDemoFill('user')}
                  className="flex-1 py-2 px-3 text-xs bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-xl font-medium transition"
                >
                  الدخول كطالب علم 📖
                </button>
              </div>
            </div>

            {/* Mode togglers */}
            <p className="text-center text-xs text-slate-500 mt-5">
              {isRegistering ? 'لديك حساب بالفعل؟' : 'ليس لديك حساب طالب علم؟'}{' '}
              <button
                id="btn-toggle-auth-mode"
                onClick={() => setIsRegistering(!isRegistering)}
                className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                {isRegistering ? 'تسجيل الدخول' : 'سجل الآن مجاناً'}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
