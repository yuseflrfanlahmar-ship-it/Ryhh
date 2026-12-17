import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Share2, Download, Eye, Calendar, ThumbsUp } from 'lucide-react';
import { db } from '../db';

interface VideoPlayerModalProps {
  video: {
    id: string;
    title: string;
    sheikhOrReader: string;
    url: string;
    description?: string;
    type: 'video_lecture' | 'quran_video' | 'activity';
    canDownload?: boolean;
    date?: string;
  } | null;
  onClose: () => void;
}

export default function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [likes, setLikes] = useState(24);
  const [hasLiked, setHasLiked] = useState(false);

  useEffect(() => {
    if (video) {
      setIsFullscreen(false);
      setLikes(Math.floor(Math.random() * 80) + 12);
      setHasLiked(false);

      // Increment video views in storage
      if (video.type === 'video_lecture') {
        db.incrementVideoLectureViews(video.id);
      } else if (video.type === 'quran_video') {
        db.incrementQuranVideoViews(video.id);
      } else if (video.type === 'activity') {
        db.incrementActivityViews(video.id);
      }
    }
  }, [video]);

  if (!video) return null;

  const handleShare = () => {
    const shareText = `شاهد محاضرة/تلاوة "${video.title}" لفضيلة الشيخ/القارئ ${video.sheikhOrReader} عبر تطبيق حلقات مسجد الفجير المبارك: ${video.url}`;
    
    if (navigator.share) {
      navigator.share({
        title: video.title,
        text: shareText,
        url: window.location.href
      }).catch(err => console.log('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(shareText);
      alert('تم نسخ رابط مشاركة الفيديو بنجاح!');
    }
  };

  const handleDownload = () => {
    alert('بدأ محاكاة تنزيل الفيديو... سيتوفر الفيديو قريباً في قسم التنزيلات لمشاهدته دون اتصال بالإنترنت.');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          id="video-player-modal"
          className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(4,120,87,0.3)] border border-emerald-500/20"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', duration: 0.5 }}
        >
          {/* Close button top right */}
          <button
            id="btn-close-video"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 bg-slate-950/60 hover:bg-slate-950/80 text-white p-2.5 rounded-full transition shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Iframe Video Section */}
          <div className="relative aspect-video bg-black">
            <iframe
              id="mosque-video-iframe"
              className="w-full h-full"
              src={`${video.url}${video.url.includes('?') ? '&' : '?'}autoplay=1&rel=0&modestbranding=1`}
              title={video.title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>

          {/* Content Details section */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-2">
                  {video.type === 'video_lecture' && '🎥 محاضرة مرئية'}
                  {video.type === 'quran_video' && '📺 القرآن الكريم فيديو'}
                  {video.type === 'activity' && '🎬 فيديو الأنشطة والدورات'}
                </span>
                <h2 className="text-xl font-bold text-slate-800 dark:text-amber-100 leading-snug">
                  {video.title}
                </h2>
                <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                  مقدّم المحتوى: {video.sheikhOrReader}
                </p>
              </div>

              {/* Share & Download Toolbar */}
              <div className="flex items-center gap-2">
                <button
                  id="btn-like-video"
                  onClick={() => {
                    setLikes(hasLiked ? likes - 1 : likes + 1);
                    setHasLiked(!hasLiked);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm border transition ${
                    hasLiked 
                      ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 border-amber-200 dark:border-amber-900' 
                      : 'text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <ThumbsUp className={`w-4 h-4 ${hasLiked ? 'fill-current' : ''}`} />
                  <span>{likes}</span>
                </button>

                <button
                  id="btn-share-video"
                  onClick={handleShare}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm transition"
                >
                  <Share2 className="w-4 h-4" />
                  <span>مشاركة</span>
                </button>

                {video.canDownload !== false && (
                  <button
                    id="btn-download-video"
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition shadow-md shadow-emerald-600/10"
                  >
                    <Download className="w-4 h-4" />
                    <span>تنزيل</span>
                  </button>
                )}
              </div>
            </div>

            {/* Description & Metadata Stats */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">وصف المحتوى</h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {video.description || 'لم يتم إدخال وصف تفصيلي لهذا المحتوى المبارك بعد. تابع قنوات مسجد الفجير للمزيد من التفاصيل والأنشطة الإيمانية.'}
                </p>
              </div>

              {/* Stats Grid */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-center gap-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-4 h-4" /> المشاهدات:
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-amber-200">
                    {(Math.floor(Math.random() * 150) + 200).toLocaleString('ar-EG')} مشاهدة
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" /> تاريخ النشر:
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-amber-200">
                    {video.date || '٢٠٢٦/٠٧/١١'}
                  </span>
                </div>

                <div className="border-t border-slate-200/50 dark:border-slate-700 pt-2 flex items-center justify-between text-xs">
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">حالة البث:</span>
                  <span className="text-slate-400">جودة HD تلقائية</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
