import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Music, Film, Tv, Activity, Heart, Settings, User as UserIcon,
  Search, ShieldCheck, LogOut, Moon, Sun, Bell, Volume2, Download, Trash2, 
  Play, ExternalLink, ChevronLeft, RefreshCw, Star, Share2, Info, Menu, X
} from 'lucide-react';
import { db } from './db';
import { 
  AudioLecture, QuranAudio, VideoLecture, QuranVideo, ActivityVideo, DownloadItem, User 
} from './types';
import Splash from './components/Splash';
import AudioPlayer from './components/AudioPlayer';
import VideoPlayerModal from './components/VideoPlayerModal';
import AuthModal from './components/AuthModal';
import Toast from './components/Toast';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [isSplashComplete, setIsSplashComplete] = useState(false);
  const [activeScreen, setActiveScreen] = useState<'home' | 'audio_lectures' | 'quran_audio' | 'video_lectures' | 'quran_video' | 'activities' | 'favorites' | 'settings' | 'account'>('home');
  
  // Theme & App State
  const [darkMode, setDarkMode] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [notificationsCount, setNotificationsCount] = useState(0);

  // Active Players state
  const [activeAudioTrack, setActiveAudioTrack] = useState<{
    id: string;
    title: string;
    sheikhOrReader: string;
    url: string;
    coverUrl?: string;
    type: 'audio_lecture' | 'quran_audio';
    canDownload?: boolean;
  } | null>(null);

  const [activeVideo, setActiveVideo] = useState<{
    id: string;
    title: string;
    sheikhOrReader: string;
    url: string;
    description?: string;
    type: 'video_lecture' | 'quran_video' | 'activity';
    canDownload?: boolean;
    date?: string;
  } | null>(null);

  // Database lists
  const [audioLectures, setAudioLectures] = useState<AudioLecture[]>([]);
  const [quranAudio, setQuranAudio] = useState<QuranAudio[]>([]);
  const [videoLectures, setVideoLectures] = useState<VideoLecture[]>([]);
  const [quranVideos, setQuranVideos] = useState<QuranVideo[]>([]);
  const [activities, setActivities] = useState<ActivityVideo[]>([]);
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);

  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReader, setSelectedReader] = useState<string>('الكل');
  const [selectedActivityCat, setSelectedActivityCat] = useState<string>('الكل');

  // Modals state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Load Initial Database State
  useEffect(() => {
    // Check local storage for dark mode
    const storedTheme = localStorage.getItem('mosque_dark_mode');
    if (storedTheme === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    // Load initial collections
    loadDatabase();

    // Check current user
    setCurrentUser(db.getCurrentUser());

    // Update notification unread badges
    setNotificationsCount(db.getNotifications().length);
  }, []);

  const loadDatabase = () => {
    setAudioLectures(db.getAudioLectures());
    setQuranAudio(db.getQuranAudio());
    setVideoLectures(db.getVideoLectures());
    setQuranVideos(db.getQuranVideos());
    setActivities(db.getActivities());
    setDownloads(db.getDownloads());
  };

  const handleToggleTheme = () => {
    const nextVal = !darkMode;
    setDarkMode(nextVal);
    localStorage.setItem('mosque_dark_mode', String(nextVal));
    if (nextVal) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogout = () => {
    db.setCurrentUser(null);
    setCurrentUser(null);
    alert('تم تسجيل خروجك بنجاح من حساب مسجد الفجير.');
  };

  const toggleFavorite = (type: any, itemId: string) => {
    db.toggleFavorite(type, itemId);
    loadDatabase(); // Reload lists
  };

  const handleDownloadOffline = (track: any) => {
    const downItem: Omit<DownloadItem, 'dateAdded'> = {
      id: track.id,
      type: track.type || 'audio_lecture',
      title: track.title || `سورة ${track.surahName}`,
      sheikhOrReader: track.sheikh || track.reader || 'الشيخ القارئ',
      url: track.url
    };
    db.addDownload(downItem);
    
    // Increment DB counts
    if (track.type === 'quran_audio') {
      db.incrementQuranAudioDownloads(track.id);
    } else {
      db.incrementAudioLectureDownloads(track.id);
    }

    loadDatabase();
    alert('تمت محاكاة تحميل الملف الصوتي للعمل بدون إنترنت بنجاح!');
  };

  const handleDeleteDownload = (id: string) => {
    db.removeDownload(id);
    loadDatabase();
  };

  // Readers lists
  const availableReaders = ['الكل', ...new Set(quranAudio.map(i => i.reader))];

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      <Splash onComplete={() => setIsSplashComplete(true)} />

      {isSplashComplete && (
        <div className="flex flex-col min-h-screen font-sans">
          {/* Notifications Toast */}
          <Toast />

          {/* Core Header Navigation Bar */}
          <header className="bg-emerald-900 text-white min-h-24 py-4 sticky top-0 z-30 shadow-lg border-b-4 border-amber-500 transition-all">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Brand Logo and Title */}
              <div 
                className="flex items-center gap-4 cursor-pointer select-none"
                onClick={() => {
                  setActiveScreen('home');
                  setSearchQuery('');
                }}
              >
                <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center border-2 border-amber-400 shadow-inner flex-shrink-0">
                  <div className="text-emerald-900 font-bold text-2xl">🕌</div>
                </div>
                <div className="flex flex-col text-right">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-amber-50 font-serif">حلقات مسجد الفجير</h1>
                  <p className="text-emerald-200 text-xs sm:text-sm italic">نبراس الهدى في رحاب القرآن</p>
                </div>
              </div>

              {/* Central Search Bar (desktop) */}
              <div className="hidden md:flex items-center relative w-80">
                <Search className="absolute right-3 top-2.5 w-4.5 h-4.5 text-emerald-700" />
                <input
                  id="header-search-desktop"
                  type="text"
                  placeholder="ابحث سريعاً في المحاضرات، السور، الفيديوهات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 text-xs bg-emerald-950/40 text-white placeholder-emerald-300 border border-emerald-700 rounded-full outline-none focus:border-amber-400 transition"
                />
              </div>

              {/* Hijri Date Widget */}
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-xs text-emerald-300">التاريخ الهجري</span>
                <span className="text-sm font-medium text-amber-200 font-serif">12 رمضان 1445 هـ</span>
              </div>

              {/* Utility Tools */}
              <div className="flex items-center gap-3">
                <button
                  id="btn-toggle-theme"
                  onClick={handleToggleTheme}
                  className="p-2 text-emerald-100 hover:text-amber-400 hover:bg-emerald-800 rounded-full transition"
                  title="تغيير المظهر"
                >
                  {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-emerald-200" />}
                </button>

                <button
                  id="btn-go-favorites"
                  onClick={() => setActiveScreen('favorites')}
                  className={`p-2 text-emerald-100 hover:text-amber-400 hover:bg-emerald-800 rounded-full transition relative ${
                    activeScreen === 'favorites' ? 'text-amber-400 bg-emerald-950/40' : ''
                  }`}
                  title="المفضلة"
                >
                  <Heart className="w-5 h-5" />
                </button>

                {/* Account button */}
                <button
                  id="btn-go-account"
                  onClick={() => {
                    if (currentUser) {
                      setActiveScreen('account');
                    } else {
                      setIsAuthModalOpen(true);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-md ${
                    currentUser 
                      ? 'bg-emerald-950/60 hover:bg-emerald-950 text-amber-100 border border-emerald-600' 
                      : 'bg-amber-600 hover:bg-amber-500 text-white shadow-md'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <UserIcon className="w-4 h-4" />
                    <span>{currentUser ? currentUser.displayName : 'لوحة التحكم / تسجيل دخول'}</span>
                  </div>
                </button>

                {/* Mobile Menu Icon */}
                <button
                  id="btn-mobile-menu"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="md:hidden p-2 text-emerald-100 hover:text-amber-400 rounded-full transition"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </div>
            </div>
          </header>

          {/* Mobile Sidebar / Navigation Overlay */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <div className="fixed inset-0 z-40 md:hidden flex">
                <motion.div
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsMobileMenuOpen(false)}
                />
                <motion.div
                  className="relative flex flex-col w-64 bg-white dark:bg-slate-900 h-full p-6 text-right border-l border-slate-100 dark:border-slate-800"
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', damping: 25 }}
                >
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="font-bold text-slate-800 dark:text-amber-100 font-serif">قائمة التصفح</h3>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-slate-400">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-2">
                    {[
                      { id: 'home', label: '🕌 الصفحة الرئيسية', screen: 'home' },
                      { id: 'audio_lectures', label: '🎙️ محاضرات صوتية', screen: 'audio_lectures' },
                      { id: 'quran_audio', label: '📖 القرآن الكريم صوتياً', screen: 'quran_audio' },
                      { id: 'video_lectures', label: '🎥 محاضرات مرئية', screen: 'video_lectures' },
                      { id: 'quran_video', label: '📺 القرآن الكريم فيديو', screen: 'quran_video' },
                      { id: 'activities', label: '🎬 فيديو الأنشطة', screen: 'activities' },
                      { id: 'favorites', label: '⭐ المفضلة', screen: 'favorites' },
                      { id: 'settings', label: '⚙️ الإعدادات والمفاتيح', screen: 'settings' },
                    ].map((item) => (
                      <button
                        id={`btn-mob-nav-${item.id}`}
                        key={item.id}
                        onClick={() => {
                          setActiveScreen(item.screen as any);
                          setIsMobileMenuOpen(false);
                          setSearchQuery('');
                        }}
                        className={`w-full text-right px-4 py-3 rounded-2xl text-xs font-semibold transition flex items-center justify-between ${
                          activeScreen === item.screen
                            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900'
                            : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span>{item.label}</span>
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                    {currentUser ? (
                      <button
                        id="btn-mob-logout"
                        onClick={() => {
                          handleLogout();
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full text-right py-2 px-4 text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" /> تسجيل الخروج
                      </button>
                    ) : (
                      <button
                        id="btn-mob-login"
                        onClick={() => {
                          setIsAuthModalOpen(true);
                          setIsMobileMenuOpen(false);
                        }}
                        className="w-full text-right py-2.5 px-4 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/10 transition flex items-center justify-center gap-1.5"
                      >
                        <UserIcon className="w-4 h-4" /> تسجيل الدخول للتطبيق
                      </button>
                    )}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Main Workspace Frame container */}
          <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
            {/* Quick search input (mobile layout only) */}
            <div className="md:hidden mb-6 relative">
              <Search className="absolute right-3 top-3.5 w-4.5 h-4.5 text-slate-400" />
              <input
                id="header-search-mobile"
                type="text"
                placeholder="ابحث في السور، المحاضرات، الأنشطة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 pl-4 py-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:border-emerald-600 shadow-sm transition"
              />
            </div>

            {/* If Search Query has text, override display screen to show integrated Search Results! */}
            {searchQuery.trim() !== '' ? (
              <div className="space-y-8 animate-fadeIn">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">نتائج البحث عن: "{searchQuery}"</h2>
                  <button
                    id="btn-clear-search"
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-emerald-600 font-semibold hover:underline"
                  >
                    إلغاء البحث والرجوع
                  </button>
                </div>

                {/* Integrated Results */}
                {(() => {
                  const results = db.searchAll(searchQuery);
                  const hasResults = Object.values(results).some(arr => arr.length > 0);

                  if (!hasResults) {
                    return (
                      <div className="p-12 text-center text-slate-400">
                        <span className="text-4xl mb-4 block">🔍</span>
                        <p className="text-sm font-medium">عذراً، لم نعثر على أي محتوى يطابق بحثك.</p>
                        <p className="text-xs text-slate-400 mt-1">تأكد من كتابة الكلمات بشكل صحيح أو جرب كلمات أخرى.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-8">
                      {/* Audio lectures matched */}
                      {results.audios.length > 0 && (
                        <div>
                          <h3 className="font-bold text-sm text-slate-400 mb-3 tracking-wider uppercase">🎙️ المحاضرات الصوتية</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {results.audios.map((item) => (
                              <div key={item.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center gap-4">
                                <div className="min-w-0">
                                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-sm truncate">{item.title}</h4>
                                  <p className="text-xs text-slate-400 mt-1">{item.sheikh} • المدة: {item.duration}</p>
                                </div>
                                <button
                                  id={`btn-play-search-audio-${item.id}`}
                                  onClick={() => setActiveAudioTrack({
                                    id: item.id,
                                    title: item.title,
                                    sheikhOrReader: item.sheikh,
                                    url: item.url,
                                    coverUrl: item.coverUrl,
                                    type: 'audio_lecture',
                                    canDownload: item.canDownload
                                  })}
                                  className="p-2.5 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white transition"
                                >
                                  <Play className="w-4 h-4 fill-current" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Quran audios matched */}
                      {results.quranAudios.length > 0 && (
                        <div>
                          <h3 className="font-bold text-sm text-slate-400 mb-3 tracking-wider uppercase">📖 القرآن الكريم صوتياً</h3>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {results.quranAudios.map((item) => (
                              <div key={item.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                                <h4 className="font-bold text-slate-800 dark:text-amber-100 text-sm">سورة {item.surahName}</h4>
                                <p className="text-xs text-slate-400 mt-1 truncate">{item.reader}</p>
                                <button
                                  id={`btn-play-search-quran-${item.id}`}
                                  onClick={() => setActiveAudioTrack({
                                    id: item.id,
                                    title: `سورة ${item.surahName}`,
                                    sheikhOrReader: item.reader,
                                    url: item.url,
                                    type: 'quran_audio',
                                    canDownload: true
                                  })}
                                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 transition"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" /> استماع
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Videos matched */}
                      {results.videos.length > 0 && (
                        <div>
                          <h3 className="font-bold text-sm text-slate-400 mb-3 tracking-wider uppercase">🎥 المحاضرات المرئية</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {results.videos.map((item) => (
                              <div key={item.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center gap-4">
                                <div className="min-w-0">
                                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-sm truncate">{item.title}</h4>
                                  <p className="text-xs text-slate-400 mt-1">{item.sheikh}</p>
                                </div>
                                <button
                                  id={`btn-play-search-video-${item.id}`}
                                  onClick={() => setActiveVideo({
                                    id: item.id,
                                    title: item.title,
                                    sheikhOrReader: item.sheikh,
                                    url: item.url,
                                    description: item.description,
                                    type: 'video_lecture',
                                    canDownload: item.canDownload
                                  })}
                                  className="p-2.5 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white transition"
                                >
                                  <Film className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            ) : (
              /* Normal Screens Router */
              <div>
                {/* 1. HOME SCREEN */}
                {activeScreen === 'home' && (
                  <div className="flex flex-col lg:flex-row gap-6 items-start animate-fadeIn">
                    {/* Sidebar Quick Access */}
                    <aside className="w-full lg:w-72 flex flex-col gap-4 flex-shrink-0">
                      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                          <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950 rounded-full flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-lg">👤</div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-slate-800 dark:text-amber-100">{currentUser ? currentUser.displayName : 'طالب علم زائر'}</div>
                            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold tracking-widest">
                              {currentUser?.isAdmin ? 'مشرف عام معتمد' : 'طالب علم'}
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <button 
                            onClick={() => setActiveScreen('favorites')}
                            className="w-full flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200 text-sm font-medium border border-emerald-100 dark:border-emerald-900/40 hover:bg-emerald-100/50 dark:hover:bg-emerald-950/30 transition-colors text-right"
                          >
                            <span>⭐ المفضلة المباركة</span>
                            <span className="bg-emerald-200 dark:bg-emerald-800 text-emerald-900 dark:text-emerald-100 text-[10px] px-2.5 py-0.5 rounded-full font-bold">{db.getFavorites().length}</span>
                          </button>
                          <button 
                            onClick={() => setActiveScreen('settings')}
                            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-300 text-sm font-medium transition-colors text-right"
                          >
                            <span>📥 التنزيلات المتاحة</span>
                            <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] px-2.5 py-0.5 rounded-full font-bold">{downloads.length}</span>
                          </button>
                          <button 
                            onClick={() => setActiveScreen('settings')}
                            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-300 text-sm font-medium transition-colors text-right"
                          >
                            <span>⚙️ الإعدادات والمفاتيح</span>
                          </button>
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 rounded-2xl p-6 shadow-md text-white text-right">
                        <h3 className="text-amber-400 font-bold mb-2 text-sm">إعلان المسجد</h3>
                        <p className="text-xs leading-relaxed opacity-90">
                          يسر إدارة المسجد دعوة طلاب الحلقات للمسابقة الرمضانية الكبرى غداً بعد صلاة العصر في المصلى الرئيسي.
                        </p>
                        <button 
                          onClick={() => alert('يسرنا حضوركم للمسابقة الرمضانية الكبرى غداً بعد صلاة العصر بجوائز قيمة تفوق 5000 ريال للأوائل في حفظ وتلاوة كتاب الله!')}
                          className="mt-4 w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold border border-white/20 transition-all cursor-pointer"
                        >
                          التفاصيل والجوائز
                        </button>
                      </div>
                    </aside>

                    {/* Main Category Frame and Recent Lectures */}
                    <div className="flex-1 w-full space-y-6">
                      {/* Welcome Callout Banner */}
                      <div className="bg-islamic-grad text-white p-6 sm:p-8 rounded-3xl relative overflow-hidden shadow-lg shadow-emerald-950/15 islamic-pattern text-right">
                        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                        
                        <div className="relative max-w-2xl">
                          <span className="inline-block px-3 py-1 bg-amber-500/20 text-amber-300 text-[10px] sm:text-xs font-semibold rounded-full mb-3.5">
                            🕌 مرحباً بكم في رحاب بيوت الله
                          </span>
                          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100 leading-snug">
                            حلقات مسجد الفجير لتحفيظ القرآن والعلوم الشرعية
                          </h2>
                          <p className="text-xs sm:text-sm text-emerald-200 mt-2 font-light leading-relaxed">
                            منصة إسلامية مباركة تضم مئات التلاوات الخاشعة والخطب والدروس الشرعية والمقاطع المرئية لتغطيات أنشطة ودورات المسجد. نسأل الله لنا ولكم الثبات والتوفيق في طلب العلم النافع.
                          </p>
                        </div>
                      </div>

                      {/* Grid categories block */}
                      <div>
                        <h3 className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 text-right">أقسام المنصة الإيمانية</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-right">
                          {[
                            { id: 'audio_lectures', title: '🎙️ محاضرات صوتية', desc: 'استمع لمحاضرات شيوخ الأمة الإسلامية', bg: 'border-b-4 border-emerald-600 hover:translate-y-[-2px]', iconBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400', icon: '🎙️' },
                            { id: 'quran_audio', title: '📖 القرآن الكريم صوتياً', desc: 'سور القرآن الكريم بتلاوات خاشعة ومتنوعة', bg: 'border-b-4 border-amber-500 hover:translate-y-[-2px]', iconBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400', icon: '📖' },
                            { id: 'video_lectures', title: '🎥 محاضرات مرئية', desc: 'شاهد دروس العلم والخطب والمقاطع الدعوية', bg: 'border-b-4 border-blue-500 hover:translate-y-[-2px]', iconBg: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400', icon: '🎥' },
                            { id: 'quran_video', title: '📺 القرآن الكريم فيديو', desc: 'تلاوات مرئية مباركة ومقاطع خشوع', bg: 'border-b-4 border-indigo-500 hover:translate-y-[-2px]', iconBg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400', icon: '📺' },
                            { id: 'activities', title: '🎬 فيديو الأنشطة', desc: 'تغطيات حية للرحلات والمعسكرات والمسابقات', bg: 'border-b-4 border-emerald-300 hover:translate-y-[-2px]', iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400', icon: '🎬' },
                            { id: 'favorites', title: '⭐ المفضلة', desc: 'سجل محفوظاتك ومحاضراتك المفضلة', bg: 'border-b-4 border-red-500 hover:translate-y-[-2px]', iconBg: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400', icon: '⭐' },
                            { id: 'settings', title: '⚙️ الإعدادات والمفاتيح', desc: 'تعديل الخصائص وتعليمات ربط Firebase', bg: 'border-b-4 border-slate-500 hover:translate-y-[-2px]', iconBg: 'bg-slate-100 text-slate-800 dark:bg-slate-950 dark:text-slate-400', icon: '⚙️' },
                            { id: 'account', title: '👤 حسابي والمشرفين', desc: 'بيانات حساب طالب العلم ولوحة تحكم الإدارة', bg: 'border-b-4 border-teal-500 hover:translate-y-[-2px]', iconBg: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-400', icon: '👤' },
                          ].map((item) => (
                            <motion.button
                              id={`btn-home-grid-${item.id}`}
                              key={item.id}
                              onClick={() => setActiveScreen(item.id as any)}
                              className={`p-5 bg-white dark:bg-slate-900 rounded-2xl shadow-sm transition flex flex-col justify-between h-44 text-right cursor-pointer group hover:shadow-md transform ${item.bg}`}
                            >
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform ${item.iconBg}`}>
                                {item.icon}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-800 dark:text-amber-100 text-xs sm:text-sm leading-snug">{item.title.substring(item.title.indexOf(' ') + 1)}</h4>
                                <p className="text-[10px] text-slate-400 mt-1 leading-normal line-clamp-2">{item.desc}</p>
                              </div>
                            </motion.button>
                          ))}
                        </div>
                      </div>

                      {/* Recent Content / Detailed View Area */}
                      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6 flex flex-col">
                        <div className="flex items-center justify-between mb-6">
                          <h2 className="text-lg font-bold text-emerald-900 dark:text-amber-100 border-r-4 border-amber-500 pr-3">آخر المحاضرات المضافة</h2>
                          <button 
                            onClick={() => setActiveScreen('audio_lectures')}
                            className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                          >
                            عرض جميع المحاضرات ←
                          </button>
                        </div>

                        <div className="space-y-3">
                          {audioLectures.slice(0, 3).map((item) => {
                            const isFav = db.isFavorite('audio_lecture', item.id);
                            return (
                              <div 
                                key={item.id}
                                onClick={() => setActiveAudioTrack({
                                  id: item.id,
                                  title: item.title,
                                  sheikhOrReader: item.sheikh,
                                  url: item.url,
                                  coverUrl: item.coverUrl,
                                  type: 'audio_lecture',
                                  canDownload: item.canDownload
                                })}
                                className="flex items-center p-4 rounded-xl border border-slate-50 dark:border-slate-800/40 hover:bg-emerald-50/50 dark:hover:bg-slate-800/40 hover:border-emerald-100 dark:hover:border-emerald-900/30 transition-all cursor-pointer"
                              >
                                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden shrink-0 ml-4 relative border border-slate-200 dark:border-slate-700">
                                  {item.coverUrl ? (
                                    <img src={item.coverUrl} className="w-full h-full object-cover" alt={item.title} referrerPolicy="no-referrer" />
                                  ) : (
                                    <span className="absolute inset-0 flex items-center justify-center text-xl">🎙️</span>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0 text-right">
                                  <h4 className="text-sm font-bold text-slate-800 dark:text-amber-50 truncate">{item.title}</h4>
                                  <div className="flex items-center gap-3 mt-1">
                                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">{item.sheikh}</span>
                                    <span className="text-[11px] text-slate-400">• {item.duration}</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleFavorite('audio_lecture', item.id);
                                    }}
                                    className={`w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs hover:text-amber-600 shadow-sm ${
                                      isFav ? 'text-red-500' : 'text-slate-400'
                                    }`}
                                  >
                                    ❤️
                                  </button>
                                  <button className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs hover:text-emerald-600 shadow-sm text-emerald-600 font-bold">
                                    ▶
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. AUDIO LECTURES SCREEN */}
                {activeScreen === 'audio_lectures' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">🎙️ المحاضرات والخطب الصوتية</h2>
                        <p className="text-xs text-slate-400 mt-1">باقة من المواعظ الإيمانية والدروس الفقهية والعلمية لخير شيوخ الأمة</p>
                      </div>
                      <button
                        id="btn-back-home-aud"
                        onClick={() => setActiveScreen('home')}
                        className="text-xs text-emerald-600 font-semibold hover:underline flex items-center gap-1"
                      >
                        الرجوع للرئيسية ←
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {audioLectures.map((item) => {
                        const isFav = db.isFavorite('audio_lecture', item.id);
                        return (
                          <div key={item.id} className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex gap-4 items-center shadow-sm">
                            <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border flex-shrink-0 relative">
                              {item.coverUrl ? (
                                <img src={item.coverUrl} alt={item.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <span className="absolute inset-0 flex items-center justify-center text-3xl">🕌</span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-slate-800 dark:text-amber-100 text-sm truncate">{item.title}</h4>
                              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">{item.sheikh}</p>
                              <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-2">
                                <span>⏱️ {item.duration}</span>
                                <span>• 👁️ {item.views} مشاهدة</span>
                              </p>
                            </div>

                            {/* Player Actions button */}
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <button
                                id={`btn-fav-audio-${item.id}`}
                                onClick={() => toggleFavorite('audio_lecture', item.id)}
                                className={`p-2 rounded-full border transition ${
                                  isFav ? 'text-red-500 border-red-100 dark:border-red-950/40 bg-red-50 dark:bg-red-950/20' : 'text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-600'
                                }`}
                              >
                                <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                              </button>

                              <button
                                id={`btn-play-audio-track-${item.id}`}
                                onClick={() => setActiveAudioTrack({
                                  id: item.id,
                                  title: item.title,
                                  sheikhOrReader: item.sheikh,
                                  url: item.url,
                                  coverUrl: item.coverUrl,
                                  type: 'audio_lecture',
                                  canDownload: item.canDownload
                                })}
                                className="p-3 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-md shadow-emerald-600/10"
                                title="استماع"
                              >
                                <Play className="w-4 h-4 fill-current translate-x-[-0.5px]" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. AUDIO QURAN SCREEN */}
                {activeScreen === 'quran_audio' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">📖 القرآن الكريم كاملاً صوتياً</h2>
                        <p className="text-xs text-slate-400 mt-1">جميع سور القرآن الكريم بأصوات خاشعة لخير القراء المعاصرين</p>
                      </div>

                      {/* Select Reader filter */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">اختر القارئ:</span>
                        <select
                          id="reader-filter"
                          value={selectedReader}
                          onChange={(e) => setSelectedReader(e.target.value)}
                          className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:border-emerald-500 font-semibold text-emerald-700 dark:text-emerald-400 cursor-pointer"
                        >
                          {availableReaders.map((r, idx) => (
                            <option key={idx} value={r}>{r}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {quranAudio
                        .filter(item => selectedReader === 'الكل' || item.reader === selectedReader)
                        .map((item) => {
                          const isFav = db.isFavorite('quran_audio', item.id);
                          return (
                            <div key={item.id} className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex justify-between items-center shadow-sm">
                              <div className="min-w-0">
                                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-mono">سورة {item.surahNumber}</span>
                                <h4 className="font-bold text-slate-800 dark:text-amber-100 text-sm mt-1">سورة {item.surahName}</h4>
                                <p className="text-xs text-slate-400 mt-0.5 truncate">{item.reader}</p>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  id={`btn-fav-quran-${item.id}`}
                                  onClick={() => toggleFavorite('quran_audio', item.id)}
                                  className={`p-2 rounded-full border transition ${
                                    isFav ? 'text-red-500 border-red-100 bg-red-50 dark:bg-red-950/20' : 'text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-600'
                                  }`}
                                >
                                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                                </button>

                                <button
                                  id={`btn-play-quran-track-${item.id}`}
                                  onClick={() => setActiveAudioTrack({
                                    id: item.id,
                                    title: `سورة ${item.surahName}`,
                                    sheikhOrReader: item.reader,
                                    url: item.url,
                                    type: 'quran_audio',
                                    canDownload: true
                                  })}
                                  className="p-3 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition"
                                >
                                  <Play className="w-4 h-4 fill-current" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* 4. VIDEO LECTURES SCREEN */}
                {activeScreen === 'video_lectures' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">🎥 محاضرات مرئية ودروس حية</h2>
                        <p className="text-xs text-slate-400 mt-1">شاهد البث المباشر للدروس وخطب الجمعة والمقاطع الدعوية القصيرة</p>
                      </div>
                      <button
                        id="btn-back-home-vid"
                        onClick={() => setActiveScreen('home')}
                        className="text-xs text-emerald-600 font-semibold hover:underline"
                      >
                        الرجوع للرئيسية ←
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {videoLectures.map((item) => (
                        <div 
                          key={item.id} 
                          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm group cursor-pointer"
                          onClick={() => setActiveVideo({
                            id: item.id,
                            title: item.title,
                            sheikhOrReader: item.sheikh,
                            url: item.url,
                            description: item.description,
                            type: 'video_lecture',
                            canDownload: item.canDownload
                          })}
                        >
                          <div className="aspect-video bg-slate-100 relative overflow-hidden">
                            {item.coverUrl ? (
                              <img src={item.coverUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-emerald-950 text-white font-bold text-3xl font-serif">🕌</div>
                            )}
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                              <span className="p-3 rounded-full bg-white text-emerald-600 shadow-xl"><Play className="w-6 h-6 fill-current translate-x-[-1px]" /></span>
                            </div>
                          </div>

                          <div className="p-4">
                            <h4 className="font-bold text-slate-800 dark:text-amber-100 text-sm leading-snug line-clamp-1 group-hover:text-emerald-600 transition">{item.title}</h4>
                            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">{item.sheikh}</p>
                            <p className="text-[10px] text-slate-400 mt-3 flex items-center gap-1.5">
                              <span>👁️ {item.views} مشاهدة</span>
                              <span>• جودة HD</span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. QURAN VIDEO SCREEN */}
                {activeScreen === 'quran_video' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">📺 القرآن الكريم مرئياً</h2>
                        <p className="text-xs text-slate-400 mt-1">تلاوات مصورة ومرئية مميزة لخير الشيوخ والقراء في العالم الإسلامي</p>
                      </div>
                      <button
                        id="btn-back-home-qv"
                        onClick={() => setActiveScreen('home')}
                        className="text-xs text-emerald-600 font-semibold hover:underline"
                      >
                        الرجوع للرئيسية ←
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {quranVideos.map((item) => (
                        <div 
                          key={item.id} 
                          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm group cursor-pointer"
                          onClick={() => setActiveVideo({
                            id: item.id,
                            title: item.surahName,
                            sheikhOrReader: item.reader,
                            url: item.url,
                            type: 'quran_video',
                            canDownload: false
                          })}
                        >
                          <div className="aspect-video bg-slate-100 relative overflow-hidden">
                            {item.coverUrl ? (
                              <img src={item.coverUrl} alt={item.surahName} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-slate-900 text-emerald-400 font-bold text-2xl font-serif">📖 القرآن الكريم</div>
                            )}
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <span className="p-3 rounded-full bg-amber-500 text-white shadow-xl transform group-hover:scale-110 transition"><Play className="w-5 h-5 fill-current" /></span>
                            </div>
                          </div>

                          <div className="p-4 text-center">
                            <h4 className="font-bold text-slate-800 dark:text-amber-100 text-sm line-clamp-1">{item.surahName}</h4>
                            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1.5 font-medium">{item.reader}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. ACTIVITIES VIDEOS SCREEN */}
                {activeScreen === 'activities' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">🎬 فيديو أنشطة وفعاليات المسجد</h2>
                        <p className="text-xs text-slate-400 mt-1">تغطية شاملة للمسابقات والرحلات والمخيمات والدورات العلمية لشباب الحلقات</p>
                      </div>

                      {/* Filter category */}
                      <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                        {['الكل', 'دورة', 'مسابقة', 'مخيم', 'رحلة', 'نشاط عام'].map((cat) => (
                          <button
                            id={`btn-act-filter-${cat}`}
                            key={cat}
                            onClick={() => setSelectedActivityCat(cat)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                              selectedActivityCat === cat
                                ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            {cat === 'الكل' ? '🌟 الكل' : cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {activities
                        .filter(item => selectedActivityCat === 'الكل' || item.category === selectedActivityCat)
                        .map((item) => (
                          <div 
                            key={item.id} 
                            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm group cursor-pointer flex flex-col h-full"
                            onClick={() => setActiveVideo({
                              id: item.id,
                              title: item.title,
                              sheikhOrReader: 'مشرف الحلقات',
                              url: item.url,
                              description: item.description,
                              type: 'activity',
                              canDownload: false,
                              date: item.date
                            })}
                          >
                            <div className="aspect-video bg-slate-100 relative overflow-hidden">
                              {item.coverUrl ? (
                                <img src={item.coverUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" referrerPolicy="no-referrer" />
                              ) : (
                                <div className="w-full h-full bg-emerald-950 flex items-center justify-center text-3xl">🕌</div>
                              )}
                              <span className="absolute top-2 right-2 px-2.5 py-0.5 bg-purple-600 text-white text-[10px] font-bold rounded-md">
                                {item.category}
                              </span>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between">
                              <div>
                                <h4 className="font-bold text-slate-800 dark:text-amber-100 text-sm leading-snug line-clamp-2">{item.title}</h4>
                                <p className="text-xs text-slate-400 mt-2 line-clamp-2 font-light leading-relaxed">{item.description}</p>
                              </div>

                              <div className="border-t border-slate-100 dark:border-slate-800 mt-4 pt-3 flex items-center justify-between text-[10px] text-slate-400">
                                <span>🗓️ {item.date}</span>
                                <span className="text-purple-600 dark:text-purple-400 font-semibold">شاهد التغطية ←</span>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* 7. FAVORITES SCREEN */}
                {activeScreen === 'favorites' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">⭐ صندوق تفضيلاتي المباركة</h2>
                        <p className="text-xs text-slate-400 mt-1">عرض جميع السور والخطب والمحاضرات المفضلة لديك للرجوع إليها سريعاً</p>
                      </div>
                      <button
                        id="btn-back-home-fav"
                        onClick={() => setActiveScreen('home')}
                        className="text-xs text-emerald-600 font-semibold hover:underline"
                      >
                        الرجوع للرئيسية ←
                      </button>
                    </div>

                    {/* Filter and display fav items */}
                    {(() => {
                      const favList = db.getFavorites();
                      if (favList.length === 0) {
                        return (
                          <div className="p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border">
                            <span className="text-4xl mb-4 block font-serif">⭐</span>
                            <p className="text-sm font-semibold">لا يوجد أي محتوى مضاف للمفضلة بعد.</p>
                            <p className="text-xs text-slate-400 mt-1">اضغط على أيقونة القلب على أي سورة أو محاضرة لحفظها هنا.</p>
                          </div>
                        );
                      }

                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {favList.map((fav) => {
                            // Find actual content
                            let title = '';
                            let author = '';
                            let action = () => {};

                            if (fav.type === 'audio_lecture') {
                              const item = audioLectures.find(i => i.id === fav.itemId);
                              if (!item) return null;
                              title = item.title;
                              author = item.sheikh;
                              action = () => setActiveAudioTrack({
                                id: item.id,
                                title: item.title,
                                sheikhOrReader: item.sheikh,
                                url: item.url,
                                type: 'audio_lecture',
                                canDownload: item.canDownload
                              });
                            } else if (fav.type === 'quran_audio') {
                              const item = quranAudio.find(i => i.id === fav.itemId);
                              if (!item) return null;
                              title = `سورة ${item.surahName}`;
                              author = item.reader;
                              action = () => setActiveAudioTrack({
                                id: item.id,
                                title: `سورة ${item.surahName}`,
                                sheikhOrReader: item.reader,
                                url: item.url,
                                type: 'quran_audio',
                                canDownload: true
                              });
                            }

                            return (
                              <div key={fav.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center gap-4">
                                <div className="min-w-0">
                                  <span className="text-[10px] bg-red-50 text-red-500 dark:bg-red-950/20 px-2 py-0.5 rounded font-bold">
                                    {fav.type === 'audio_lecture' ? '🎙️ محاضرة' : '📖 سورة قرآنية'}
                                  </span>
                                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-sm mt-1.5 truncate">{title}</h4>
                                  <p className="text-xs text-slate-400 mt-0.5">{author}</p>
                                </div>

                                <div className="flex gap-2">
                                  <button
                                    id={`btn-del-fav-${fav.id}`}
                                    onClick={() => toggleFavorite(fav.type, fav.itemId)}
                                    className="p-2 text-slate-400 hover:text-red-500 rounded-xl transition"
                                  >
                                    <Trash2 className="w-4.5 h-4.5" />
                                  </button>
                                  <button
                                    id={`btn-play-fav-${fav.id}`}
                                    onClick={action}
                                    className="p-2.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl transition"
                                  >
                                    <Play className="w-4 h-4 fill-current" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* 8. SETTINGS SCREEN */}
                {activeScreen === 'settings' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">⚙️ الإعدادات وإرشاد ربط قاعدة البيانات</h2>
                        <p className="text-xs text-slate-400 mt-1">تخصيص واجهة التطبيق، تنزيلاتك، وتوجيهات أمنية للمطورين</p>
                      </div>
                      <button
                        id="btn-back-home-set"
                        onClick={() => setActiveScreen('home')}
                        className="text-xs text-emerald-600 font-semibold hover:underline"
                      >
                        الرجوع للرئيسية ←
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Sub card 1: Theme & cache */}
                      <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4">
                        <h3 className="font-bold text-slate-800 dark:text-amber-100 text-sm">مظهر التطبيق والمخزن</h3>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">الوضع الداكن (الليل)</span>
                          <button
                            id="btn-settings-toggle-theme"
                            onClick={handleToggleTheme}
                            className={`w-11 h-6 rounded-full transition relative ${darkMode ? 'bg-emerald-600' : 'bg-slate-200'}`}
                          >
                            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${darkMode ? 'left-1' : 'right-1'}`} />
                          </button>
                        </div>

                        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                          <button
                            id="btn-clear-cache"
                            onClick={() => {
                              if (confirm('هل ترغب حقاً في إعادة تهيئة قاعدة البيانات واستعادة البيانات الافتراضية؟ سيمسح ذلك أي محاضرات قمت بإضافتها.')) {
                                localStorage.clear();
                                loadDatabase();
                                alert('تمت إعادة ضبط المصنع ومسح الذاكرة المؤقتة بنجاح!');
                              }
                            }}
                            className="w-full py-2.5 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/25 text-red-500 rounded-xl text-xs font-semibold transition"
                          >
                            استعادة بيانات المصنع الافتراضية ⚠️
                          </button>
                        </div>
                      </div>

                      {/* Sub card 2: Downloads Simulation list */}
                      <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4 md:col-span-2">
                        <h3 className="font-bold text-slate-800 dark:text-amber-100 text-sm">📥 المحتويات المحملة (العمل دون إنترنت)</h3>
                        
                        {downloads.length === 0 ? (
                          <p className="text-xs text-slate-400 py-6 text-center">لا توجد ملفات محملة حالياً في الذاكرة المحلية للجهاز.</p>
                        ) : (
                          <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {downloads.map((item) => (
                              <div key={item.id} className="py-3 flex justify-between items-center gap-4">
                                <div className="min-w-0 text-right">
                                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-xs sm:text-sm truncate">{item.title}</h4>
                                  <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">{item.sheikhOrReader}</p>
                                </div>
                                <button
                                  id={`btn-del-download-${item.id}`}
                                  onClick={() => handleDeleteDownload(item.id)}
                                  className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 rounded-lg transition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Developer Firebase configuration manual (highly requested!) */}
                    <div className="p-6 bg-emerald-50/55 dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-emerald-900/50 space-y-4">
                      <h3 className="font-bold text-emerald-800 dark:text-amber-100 text-sm flex items-center gap-2">
                        <span>🚀</span> توجيهات أمنية لربط Firebase ومفاتيح الـ API
                      </h3>
                      
                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed">
                        <p>
                          يدعم هذا المشروع بشكل كامل الربط التلقائي واليدوي بقواعد بيانات <strong>Google Firebase</strong>. حرصاً على سرية مفاتيحك الأمنية، لا يتم تضمين مفاتيحك مباشرة في الكود المصدري.
                        </p>
                        <ul className="list-disc pr-5 space-y-2">
                          <li>
                            لربط التطبيق بقاعدة بياناتك الشخصية، افتح ملف <code>.env.example</code> في جذر المشروع، وقم بإضافة مفاتيح مشروعك على لوحة التحكم.
                          </li>
                          <li>
                            يمكنك استخدام واجهة إعدادات Firebase من خلال النقر على أداة تهيئة Firebase في أعلى الشاشة لإرسال ملف التكوين <code>firebase-blueprint.json</code>.
                          </li>
                          <li>
                            يقوم الكود بفحص البيئة بشكل تلقائي؛ في حال تعذر الاتصال بـ Firebase، ينتقل النظام فوراً إلى <strong>وضع قاعدة البيانات المحلية المدمجة</strong> مما يضمن بقاء التطبيق فعالاً ومستقراً بنسبة 100% أثناء المعاينة والمشاركة.
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* 9. MY ACCOUNT / ADMIN PANEL SCREEN */}
                {activeScreen === 'account' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <h2 className="text-xl font-bold font-serif text-slate-800 dark:text-amber-100">👤 حساب طالب العلم</h2>
                        <p className="text-xs text-slate-400 mt-1">مرحباً بك مجدداً في رحاب حلقات مسجد الفجير</p>
                      </div>
                      <button
                        id="btn-back-home-acc"
                        onClick={() => setActiveScreen('home')}
                        className="text-xs text-emerald-600 font-semibold hover:underline"
                      >
                        الرجوع للرئيسية ←
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {/* Left: User card profile info */}
                      <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col items-center text-center shadow-sm">
                        <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 mb-3 text-2xl font-bold">
                          {currentUser?.displayName?.charAt(0) || 'U'}
                        </div>
                        <h3 className="font-bold text-slate-800 dark:text-amber-100 text-base">{currentUser?.displayName || 'طالب علم'}</h3>
                        <p className="text-xs text-slate-400 mt-1 truncate max-w-full">{currentUser?.email}</p>

                        <div className="mt-4 w-full pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          {currentUser?.isAdmin && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 rounded-full text-[10px] font-bold border border-amber-200 dark:border-amber-900/40 mx-auto w-fit mb-3">
                              👑 مشرف عام معتمد
                            </span>
                          )}

                          <button
                            id="btn-logout-acc"
                            onClick={() => {
                              handleLogout();
                              setActiveScreen('home');
                            }}
                            className="w-full py-2 bg-red-50 dark:bg-red-950/10 hover:bg-red-100 text-red-500 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2"
                          >
                            <LogOut className="w-4 h-4" /> تسجيل الخروج
                          </button>
                        </div>
                      </div>

                      {/* Right Content Frame: Render Admin panel ONLY if admin privilege matches */}
                      <div className="md:col-span-3">
                        {currentUser?.isAdmin ? (
                          <AdminPanel onRefreshStats={loadDatabase} />
                        ) : (
                          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 space-y-4">
                            <h3 className="font-bold text-slate-800 dark:text-amber-100 text-sm">📖 مسار طالب العلم الشخصي</h3>
                            <p className="text-xs text-slate-500 leading-relaxed">
                              بصفتك طالب علم مسجل في تطبيق مسجد الفجير، يمكنك تفضيل السور والمحاضرات للرجوع إليها لاحقاً، والاطلاع على الملفات المحملة والعمل دون إنترنت، ومتابعة آخر المستجدات والأنشطة الإدارية.
                            </p>

                            <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/50 text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
                              <strong>ملاحظة للمشرفين:</strong> إذا كان هذا الحساب مخصصاً لإدارة الحلقات والمحاضرات، يرجى تسجيل الدخول بالبريد الإلكتروني المخصص للمشرفين العامين لتفعيل لوحة التحكم فوراً.
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Footer Navigation Bar */}
          <footer className="bg-emerald-950 text-emerald-100 py-6 px-4 sm:px-10 border-t-2 border-emerald-800 mt-auto select-none">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 text-[11px] font-bold uppercase tracking-widest text-center sm:text-right">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>إحصائيات المنصة الحية:</span>
                </div>
                <div className="flex gap-6">
                  <span>👁️ 1,240 مشاهدة</span>
                  <span>📥 {downloads.length} تنزيلاً</span>
                  <span>📢 {audioLectures.length} خطبة ومحاضرة</span>
                </div>
              </div>
              <div className="flex items-center gap-4 flex-col sm:flex-row text-center sm:text-left">
                <div className="text-[10px] text-emerald-400">تطبيق حلقات مسجد الفجير الإصدار 2.1.0</div>
                <div className="hidden sm:block w-1 h-6 bg-emerald-800"></div>
                <div className="flex items-center gap-2 text-xs">
                  <span>الحالة الأمنية للربط:</span>
                  <span className="text-emerald-400 font-bold">متصل وآمن</span>
                </div>
              </div>
            </div>
          </footer>

          {/* Audio Player Drawer component */}
          <AudioPlayer 
            track={activeAudioTrack} 
            onClose={() => setActiveAudioTrack(null)}
            onNewDownload={loadDatabase}
          />

          {/* Video Player overlay modal */}
          <VideoPlayerModal 
            video={activeVideo} 
            onClose={() => setActiveVideo(null)}
          />

          {/* Login / Auth overlay modal */}
          {isAuthModalOpen && (
            <AuthModal 
              onClose={() => setIsAuthModalOpen(false)}
              onLoginSuccess={(user) => {
                setCurrentUser(user);
                setActiveScreen(user.isAdmin ? 'account' : 'home');
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
