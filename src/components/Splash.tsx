import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen } from 'lucide-react';

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onComplete, 600); // Allow exit transition to finish
    }, 2500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          id="splash-screen"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-islamic-grad text-white islamic-pattern select-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          {/* Animated Gold/Green Halo Background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[100px]"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.6, 0.8, 0.6]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-amber-500/5 blur-[80px]"
              animate={{
                scale: [1.2, 1, 1.2],
                opacity: [0.4, 0.6, 0.4]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1
              }}
            />
          </div>

          <div className="relative flex flex-col items-center px-6 text-center">
            {/* Mosque Logo Icon */}
            <motion.div
              className="relative p-6 bg-emerald-950/40 rounded-full border border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.2)] mb-6"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 80 }}
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/20 to-transparent animate-spin duration-10000" />
              {/* Custom SVG Mosque Dome Outline inside beautiful golden badge */}
              <BookOpen className="w-16 h-16 text-amber-400 stroke-[1.5]" />
            </motion.div>

            {/* App Title */}
            <motion.h1
              className="font-serif text-4xl font-bold tracking-wide text-amber-100 mb-3 drop-shadow-md"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              حلقات مسجد الفجير
            </motion.h1>

            {/* App Subtitle / Quranic Verse or Welcome */}
            <motion.p
              className="text-emerald-200 text-sm font-medium tracking-widest max-w-sm leading-relaxed"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              "مَن سَلَكَ طَرِيقاً يَبْتَغِي فِيهِ عِلْماً سَهَّلَ اللَّهُ لَهُ طَرِيقاً إِلَى الجَنَّةِ"
            </motion.p>

            {/* Sub-text */}
            <motion.p
              className="text-amber-400/80 text-xs font-light mt-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1, duration: 0.5 }}
            >
              منصة المحاضرات، القرآن الكريم والأنشطة المباركة
            </motion.p>
          </div>

          {/* Loading Indicator */}
          <div className="absolute bottom-16 flex flex-col items-center gap-3">
            <motion.div
              className="w-12 h-1 bg-emerald-950 rounded-full overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              <motion.div
                className="h-full bg-amber-400 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.8, ease: 'easeInOut', delay: 0.4 }}
              />
            </motion.div>
            <span className="text-emerald-300 text-xs tracking-wider animate-pulse font-light">
              جاري تحميل منبر العلم...
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
