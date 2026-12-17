import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipBack, Volume2, Share2, Heart, Download, X, ChevronUp, ChevronDown, CheckCircle } from 'lucide-react';
import { db } from '../db';
import { DownloadItem } from '../types';

interface AudioPlayerProps {
  track: {
    id: string;
    title: string;
    sheikhOrReader: string;
    url: string;
    coverUrl?: string;
    type: 'audio_lecture' | 'quran_audio';
    canDownload?: boolean;
  } | null;
  onClose: () => void;
  onNewDownload?: () => void;
}

export default function AudioPlayer({ track, onClose, onNewDownload }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [duration, setDuration] = useState('00:00');
  const [speed, setSpeed] = useState(1);
  const [volume, setVolume] = useState(0.85);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloading' | 'completed'>( 'idle' );

  // Track changed
  useEffect(() => {
    if (track) {
      setIsPlaying(false);
      setProgress(0);
      setDownloadStatus(db.isDownloaded(track.id) ? 'completed' : 'idle');
      setIsFav(db.isFavorite(track.type, track.id));

      // Play audio on load
      if (audioRef.current) {
        audioRef.current.src = track.url;
        audioRef.current.playbackRate = speed;
        audioRef.current.volume = volume;
        audioRef.current.load();
        
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
              // Increment Views in database
              if (track.type === 'audio_lecture') {
                db.incrementAudioLectureViews(track.id);
              } else {
                db.incrementQuranAudioViews(track.id);
              }
            })
            .catch(err => {
              console.log('Autoplay blocked or failed:', err);
            });
        }
      }
    }
  }, [track]);

  // Sync volume & speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const current = audioRef.current.currentTime;
    const total = audioRef.current.duration || 1;
    setProgress((current / total) * 100);
    setCurrentTime(formatTime(current));
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setDuration(formatTime(audioRef.current.duration));
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '00:00';
    const mins = Math.floor(timeInSeconds / 60);
    const secs = Math.floor(timeInSeconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const newProgress = parseFloat(e.target.value);
    const total = audioRef.current.duration || 0;
    const newTime = (newProgress / 100) * total;
    audioRef.current.currentTime = newTime;
    setProgress(newProgress);
  };

  const toggleFavorite = () => {
    if (!track) return;
    const nextVal = db.toggleFavorite(track.type, track.id);
    setIsFav(nextVal);
  };

  const handleDownload = () => {
    if (!track) return;
    if (downloadStatus === 'completed') return;

    setDownloadStatus('downloading');

    // Simulate standard chunked download
    setTimeout(() => {
      setDownloadStatus('completed');
      
      // Save download into db
      const downItem: Omit<DownloadItem, 'dateAdded'> = {
        id: track.id,
        type: track.type,
        title: track.title,
        sheikhOrReader: track.sheikhOrReader,
        url: track.url
      };
      db.addDownload(downItem);

      // Increment stats
      if (track.type === 'audio_lecture') {
        db.incrementAudioLectureDownloads(track.id);
      } else {
        db.incrementQuranAudioDownloads(track.id);
      }

      if (onNewDownload) onNewDownload();
    }, 2000);
  };

  const handleShare = () => {
    if (!track) return;
    const shareText = `استمع إلى "${track.title}" لفضيلة الشيخ/القارئ ${track.sheikhOrReader} عبر تطبيق مسجد الفجير المبارك: ${track.url}`;
    
    if (navigator.share) {
      navigator.share({
        title: track.title,
        text: shareText,
        url: window.location.href
      }).catch(err => console.log('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(shareText);
      alert('تم نسخ رابط المشاركة وتفاصيلها بنجاح!');
    }
  };

  if (!track) return null;

  return (
    <AnimatePresence>
      <div className="fixed bottom-0 left-0 right-0 z-40 px-4 pb-4">
        <audio
          ref={audioRef}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
        />

        <motion.div
          id="audio-player-container"
          className="mx-auto max-w-4xl bg-white dark:bg-slate-900 border border-emerald-500/20 shadow-[0_-10px_35px_rgba(4,120,87,0.15)] rounded-2xl overflow-hidden glass-panel"
          initial={{ y: 150, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 150, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 25 }}
        >
          {/* Header Controls */}
          <div className="flex items-center justify-between px-4 py-2 bg-emerald-950 text-emerald-200 text-xs border-b border-emerald-900">
            <span className="flex items-center gap-1 font-serif text-amber-300">
              {track.type === 'audio_lecture' ? '🎙️ محاضرة صوتية' : '📖 القرآن الكريم صوتياً'}
            </span>
            <div className="flex items-center gap-3">
              <button
                id="btn-minimize"
                onClick={() => setIsMinimized(!isMinimized)}
                className="hover:text-white p-1 transition"
                title={isMinimized ? 'تكبير المشغل' : 'تصغير المشغل'}
              >
                {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <button
                id="btn-close-player"
                onClick={onClose}
                className="hover:text-amber-400 p-1 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className={`p-4 transition-all duration-300 ${isMinimized ? 'hidden' : 'block'}`}>
            <div className="flex flex-col md:flex-row items-center gap-4">
              {/* Cover / Icon */}
              <div className="w-14 h-14 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center border border-emerald-100 dark:border-emerald-900 flex-shrink-0 overflow-hidden shadow-inner">
                {track.coverUrl ? (
                  <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="text-2xl">🕌</span>
                )}
              </div>

              {/* Title and Speaker */}
              <div className="flex-1 text-center md:text-right min-w-0">
                <h3 className="font-semibold text-slate-800 dark:text-amber-100 text-sm md:text-base truncate leading-snug">
                  {track.title}
                </h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                  {track.sheikhOrReader}
                </p>
              </div>

              {/* Action Buttons: Fav, Share, Download */}
              <div className="flex items-center gap-2">
                <button
                  id="btn-toggle-fav"
                  onClick={toggleFavorite}
                  className={`p-2 rounded-full border transition ${
                    isFav
                      ? 'bg-red-50 dark:bg-red-950/20 text-red-500 border-red-200 dark:border-red-900'
                      : 'text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-600'
                  }`}
                  title="إضافة للمفضلة"
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                </button>

                <button
                  id="btn-share"
                  onClick={handleShare}
                  className="p-2 rounded-full border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
                  title="مشاركة المحتوى"
                >
                  <Share2 className="w-4 h-4" />
                </button>

                {track.canDownload !== false && (
                  <button
                    id="btn-download"
                    onClick={handleDownload}
                    disabled={downloadStatus === 'downloading'}
                    className={`p-2 rounded-full border transition flex items-center justify-center ${
                      downloadStatus === 'completed'
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border-emerald-200 dark:border-emerald-800'
                        : downloadStatus === 'downloading'
                        ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 border-amber-200 dark:border-amber-800 animate-pulse'
                        : 'text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-600'
                    }`}
                    title="تنزيل للاستماع دون إنترنت"
                  >
                    {downloadStatus === 'completed' ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <Download className={`w-4 h-4 ${downloadStatus === 'downloading' ? 'animate-bounce' : ''}`} />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Seek Bar Slider */}
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs text-slate-400 font-mono select-none">{currentTime}</span>
              <div className="flex-1 relative group">
                <input
                  id="seek-slider"
                  type="range"
                  min="0"
                  max="100"
                  step="0.1"
                  value={progress}
                  onChange={handleSeek}
                  className="w-full accent-emerald-600 dark:accent-emerald-400 h-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 cursor-pointer"
                />
              </div>
              <span className="text-xs text-slate-400 font-mono select-none">{duration}</span>
            </div>

            {/* Playback Controls & Speed / Volume */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {/* Speed Buttons */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-400 ml-1">السرعة:</span>
                {[1, 1.25, 1.5, 2].map((s) => (
                  <button
                    id={`btn-speed-${s}`}
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={`px-2 py-0.5 rounded text-xs font-mono transition ${
                      speed === s
                        ? 'bg-emerald-600 text-white font-semibold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              {/* Main Play Controls */}
              <div className="flex items-center gap-3">
                <button
                  id="btn-backward-10"
                  onClick={() => {
                    if (audioRef.current) audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
                  }}
                  className="p-2 text-slate-400 hover:text-emerald-600 transition"
                  title="رجوع 10 ثواني"
                >
                  <SkipBack className="w-5 h-5 rotate-180" />
                </button>

                <button
                  id="btn-play-pause-floating"
                  onClick={togglePlay}
                  className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-lg hover:shadow-emerald-500/20 transform hover:scale-105 transition"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current translate-x-[-1px]" />
                  )}
                </button>

                <button
                  id="btn-forward-10"
                  onClick={() => {
                    if (audioRef.current) audioRef.current.currentTime = Math.min(audioRef.current.duration || 0, audioRef.current.currentTime + 10);
                  }}
                  className="p-2 text-slate-400 hover:text-emerald-600 transition"
                  title="تقدم 10 ثواني"
                >
                  <SkipBack className="w-5 h-5" />
                </button>
              </div>

              {/* Volume Slider */}
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-slate-400" />
                <input
                  id="volume-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-20 accent-emerald-600 dark:accent-emerald-400 h-1 rounded-lg bg-slate-100 dark:bg-slate-800 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Minimized Bar view */}
          <div
            id="minimized-player-bar"
            onClick={() => setIsMinimized(false)}
            className={`p-3 bg-emerald-50 dark:bg-emerald-950/20 cursor-pointer flex items-center justify-between gap-4 ${
              isMinimized ? 'flex' : 'hidden'
            }`}
          >
            <div className="flex items-center gap-3 truncate">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
              <p className="text-xs font-semibold text-slate-700 dark:text-amber-100 truncate">
                {track.title}
              </p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 hidden sm:inline truncate">
                • {track.sheikhOrReader}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                id="btn-toggle-play-min"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                className="p-1.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 translate-x-[-0.5px]" />}
              </button>
              <button
                id="btn-close-min"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
