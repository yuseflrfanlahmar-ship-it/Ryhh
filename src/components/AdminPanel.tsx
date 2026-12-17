import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, Edit2, Trash2, BarChart3, BellRing, Check, RefreshCw, Eye, Download, Info,
  BookOpen, Music, Film, Tv, Activity, ShieldAlert
} from 'lucide-react';
import { db } from '../db';
import { AudioLecture, QuranAudio, VideoLecture, QuranVideo, ActivityVideo } from '../types';

interface AdminPanelProps {
  onRefreshStats: () => void;
}

export default function AdminPanel({ onRefreshStats }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'add' | 'manage' | 'analytics' | 'broadcast'>('add');
  const [addType, setAddType] = useState<'audio_lecture' | 'quran_audio' | 'video_lecture' | 'quran_video' | 'activity'>('audio_lecture');

  // Form Fields
  const [title, setTitle] = useState('');
  const [sheikh, setSheikh] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('30:00');
  const [url, setUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [canDownload, setCanDownload] = useState(true);
  const [surahNumber, setSurahNumber] = useState(1);
  const [activityCategory, setActivityCategory] = useState<'دورة' | 'مسابقة' | 'مخيم' | 'رحلة' | 'نشاط عام'>('نشاط عام');

  // Broadcast Notification Fields
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');

  // States
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [stats, setStats] = useState(db.getStats());

  // Management categories
  const [manageCategory, setManageCategory] = useState<'audios' | 'quranAudios' | 'videos' | 'quranVideos' | 'activities'>('audios');

  const refreshStats = () => {
    setStats(db.getStats());
    onRefreshStats();
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!title || !url) {
      setErrorMsg('الرجاء إدخال العنوان ورابط الملف.');
      return;
    }

    try {
      if (addType === 'audio_lecture') {
        db.addAudioLecture({
          title,
          sheikh: sheikh || 'الشيخ المحاضر',
          description,
          duration: duration || '30:00',
          url,
          coverUrl: coverUrl || undefined,
          canDownload
        });
      } else if (addType === 'quran_audio') {
        db.addQuranAudio({
          surahName: title,
          surahNumber: Number(surahNumber),
          reader: sheikh || 'القارئ',
          url
        });
      } else if (addType === 'video_lecture') {
        db.addVideoLecture({
          title,
          sheikh: sheikh || 'الشيخ المحاضر',
          description,
          url,
          coverUrl: coverUrl || undefined,
          canDownload
        });
      } else if (addType === 'quran_video') {
        db.addQuranVideo({
          surahName: title,
          reader: sheikh || 'القارئ',
          url,
          coverUrl: coverUrl || undefined
        });
      } else if (addType === 'activity') {
        db.addActivity({
          title,
          description,
          category: activityCategory,
          url,
          coverUrl: coverUrl || undefined,
          date: new Date().toLocaleDateString('ar-EG')
        });
      }

      setSuccessMsg('تمت إضافة المحتوى الجديد بنجاح وبث الإشعارات للمستخدمين!');
      resetForm();
      refreshStats();
    } catch (err) {
      setErrorMsg('حدث خطأ أثناء حفظ المحتوى.');
    }
  };

  const resetForm = () => {
    setTitle('');
    setSheikh('');
    setDescription('');
    setDuration('30:00');
    setUrl('');
    setCoverUrl('');
    setCanDownload(true);
    setSurahNumber(1);
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle || !notifBody) {
      setErrorMsg('الرجاء تعبئة عنوان ونص الإشعار.');
      return;
    }

    db.addNotification(notifTitle, notifBody);
    setSuccessMsg('تم بث الإشعار المباشر بنجاح لجميع المستخدمين!');
    setNotifTitle('');
    setNotifBody('');
    refreshStats();
  };

  const handleDeleteItem = (category: typeof manageCategory, id: string) => {
    if (confirm('هل أنت متأكد من رغبتك في حذف هذا المحتوى نهائياً؟')) {
      if (category === 'audios') db.deleteAudioLecture(id);
      if (category === 'quranAudios') db.deleteQuranAudio(id);
      if (category === 'videos') db.deleteVideoLecture(id);
      if (category === 'quranVideos') db.deleteQuranVideo(id);
      if (category === 'activities') db.deleteActivity(id);

      setSuccessMsg('تم حذف المحتوى بنجاح.');
      refreshStats();
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-emerald-500/10">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-amber-100 font-serif flex items-center gap-2">
            <span>👑</span> لوحة تحكم المشرفين
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            إدارة الحلقات والمحاضرات والقرآن الكريم وإرسال الإشعارات المباشرة
          </p>
        </div>

        {/* Dashboard Quick Stats */}
        <div className="flex gap-2">
          <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-center border border-slate-100 dark:border-slate-800">
            <span className="block text-[10px] text-slate-400 font-medium">مجموع المشاهدات</span>
            <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{stats.totalViews}</span>
          </div>
          <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-center border border-slate-100 dark:border-slate-800">
            <span className="block text-[10px] text-slate-400 font-medium">مجموع التنزيلات</span>
            <span className="text-sm font-bold text-amber-600 dark:text-amber-400">{stats.totalDownloads}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 mb-6 overflow-x-auto gap-2 pb-1">
        <button
          id="tab-admin-add"
          onClick={() => setActiveTab('add')}
          className={`px-4 py-2 text-sm font-medium rounded-xl transition ${
            activeTab === 'add'
              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          ➕ إضافة محتوى جديد
        </button>
        <button
          id="tab-admin-manage"
          onClick={() => setActiveTab('manage')}
          className={`px-4 py-2 text-sm font-medium rounded-xl transition ${
            activeTab === 'manage'
              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          ✏️ تعديل وحذف المحتوى
        </button>
        <button
          id="tab-admin-analytics"
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-sm font-medium rounded-xl transition ${
            activeTab === 'analytics'
              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          📊 الإحصائيات والتقارير
        </button>
        <button
          id="tab-admin-broadcast"
          onClick={() => setActiveTab('broadcast')}
          className={`px-4 py-2 text-sm font-medium rounded-xl transition ${
            activeTab === 'broadcast'
              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          📢 إرسال إشعار عام
        </button>
      </div>

      {/* Success/Error Toasts */}
      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-sm rounded-2xl border border-emerald-100 dark:border-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check className="w-5 h-5 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-xs hover:underline">إخفاء</button>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 text-sm rounded-2xl border border-red-100 dark:border-red-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')} className="text-xs hover:underline">إخفاء</button>
        </div>
      )}

      {/* Tab Contents: Add Content */}
      {activeTab === 'add' && (
        <div>
          {/* Sub category selection */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-6">
            {[
              { id: 'audio_lecture', label: '🎙️ محاضرة صوتية', icon: Music },
              { id: 'quran_audio', label: '📖 قرآن كريم صوتي', icon: BookOpen },
              { id: 'video_lecture', label: '🎥 محاضرة فيديو', icon: Film },
              { id: 'quran_video', label: '📺 قرآن كريم فيديو', icon: Tv },
              { id: 'activity', label: '🎬 فيديو نشاط', icon: Activity },
            ].map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  id={`btn-add-cat-${cat.id}`}
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setAddType(cat.id as any);
                    resetForm();
                  }}
                  className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-2 transition ${
                    addType === cat.id
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/15'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Form */}
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">العنوان أو اسم السورة *</label>
                <input
                  id="form-title"
                  type="text"
                  placeholder="مثال: فضائل بر الوالدين أو سورة آل عمران"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">اسم الشيخ أو القارئ *</label>
                <input
                  id="form-sheikh"
                  type="text"
                  placeholder="مثال: الشيخ ماهر المعيقلي"
                  value={sheikh}
                  onChange={(e) => setSheikh(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">رابط الملف (MP3 / YouTube Embed) *</label>
                <input
                  id="form-url"
                  type="text"
                  placeholder="مثال: https://www.youtube.com/embed/... أو رابط ملف صوتي مباشر"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">ملاحظة: للفيديوهات، يرجى استخدام روابط التضمين (embed) من يوتيوب.</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">رابط صورة الغلاف أو الغلاف الخلفي (اختياري)</label>
                <input
                  id="form-cover"
                  type="text"
                  placeholder="مثال: https://images.unsplash.com/..."
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Custom Conditional Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {addType === 'quran_audio' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">رقم السورة</label>
                  <input
                    id="form-surah-number"
                    type="number"
                    min="1"
                    max="114"
                    value={surahNumber}
                    onChange={(e) => setSurahNumber(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              {addType === 'audio_lecture' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">مدة المحاضرة</label>
                  <input
                    id="form-duration"
                    type="text"
                    placeholder="مثال: 45:30"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              {addType === 'activity' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">نوع النشاط</label>
                  <select
                    id="form-activity-category"
                    value={activityCategory}
                    onChange={(e: any) => setActivityCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500"
                  >
                    <option value="دورة">📚 دورة علمية</option>
                    <option value="مسابقة">🏆 مسابقة قرآنية</option>
                    <option value="مخيم">⛺ مخيم إيماني</option>
                    <option value="رحلة">🚌 رحلة ترفيهية</option>
                    <option value="نشاط عام">🕌 نشاط عام</option>
                  </select>
                </div>
              )}

              {(addType === 'audio_lecture' || addType === 'video_lecture') && (
                <div className="flex items-center gap-3 pt-6">
                  <input
                    id="form-can-download"
                    type="checkbox"
                    checked={canDownload}
                    onChange={(e) => setCanDownload(e.target.checked)}
                    className="w-4.5 h-4.5 accent-emerald-600 rounded cursor-pointer"
                  />
                  <label htmlFor="form-can-download" className="text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                    السماح للمستخدم بتنزيل هذا الملف
                  </label>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">الوصف التفصيلي للمحتوى (اختياري)</label>
              <textarea
                id="form-description"
                placeholder="أدخل ملخص المحتوى أو تفاصيل أكثر هنا..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <button
              id="btn-save-content"
              type="submit"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/10 hover:shadow-emerald-600/25 transition active:scale-95 text-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> حفظ ونشر المحتوى المبارك
            </button>
          </form>
        </div>
      )}

      {/* Tab Contents: Manage / Delete Content */}
      {activeTab === 'manage' && (
        <div>
          <div className="flex gap-2 mb-6 overflow-x-auto pb-1.5">
            {[
              { id: 'audios', label: 'المحاضرات الصوتية' },
              { id: 'quranAudios', label: 'القرآن الكريم صوتي' },
              { id: 'videos', label: 'محاضرات الفيديو' },
              { id: 'quranVideos', label: 'القرآن الكريم فيديو' },
              { id: 'activities', label: 'فيديوهات الأنشطة' },
            ].map((m) => (
              <button
                id={`btn-manage-tab-${m.id}`}
                key={m.id}
                onClick={() => setManageCategory(m.id as any)}
                className={`px-3 py-1.5 text-xs rounded-xl border transition flex-shrink-0 ${
                  manageCategory === m.id
                    ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-800'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* List items to delete/edit */}
          <div className="space-y-3">
            {manageCategory === 'audios' && db.getAudioLectures().map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-sm truncate">{item.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">{item.sheikh} • {item.duration} • تنزيل: {item.canDownload ? 'نعم' : 'لا'}</p>
                </div>
                <button
                  id={`btn-del-audio-${item.id}`}
                  onClick={() => handleDeleteItem('audios', item.id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition"
                  title="حذف"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))}

            {manageCategory === 'quranAudios' && db.getQuranAudio().map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-sm truncate">سورة {item.surahName}</h4>
                  <p className="text-xs text-slate-400 mt-1">{item.reader} • الرقم: {item.surahNumber}</p>
                </div>
                <button
                  id={`btn-del-quranaudio-${item.id}`}
                  onClick={() => handleDeleteItem('quranAudios', item.id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))}

            {manageCategory === 'videos' && db.getVideoLectures().map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-sm truncate">{item.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">{item.sheikh} • تنزيل: {item.canDownload ? 'نعم' : 'لا'}</p>
                </div>
                <button
                  id={`btn-del-video-${item.id}`}
                  onClick={() => handleDeleteItem('videos', item.id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))}

            {manageCategory === 'quranVideos' && db.getQuranVideos().map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-sm truncate">{item.surahName}</h4>
                  <p className="text-xs text-slate-400 mt-1">{item.reader}</p>
                </div>
                <button
                  id={`btn-del-quranvideo-${item.id}`}
                  onClick={() => handleDeleteItem('quranVideos', item.id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))}

            {manageCategory === 'activities' && db.getActivities().map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <span className="inline-block px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-[10px] rounded mb-1">{item.category}</span>
                  <h4 className="font-semibold text-slate-800 dark:text-amber-100 text-sm truncate">{item.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">تاريخ النشر: {item.date}</p>
                </div>
                <button
                  id={`btn-del-activity-${item.id}`}
                  onClick={() => handleDeleteItem('activities', item.id)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Contents: Analytics */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 rounded-2xl text-center">
              <Eye className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
              <span className="text-xs text-slate-400 block">إجمالي المشاهدات للبث</span>
              <span className="text-2xl font-bold text-slate-800 dark:text-amber-100 mt-1 block">
                {stats.totalViews.toLocaleString('ar-EG')}
              </span>
            </div>

            <div className="p-4 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900 rounded-2xl text-center">
              <Download className="w-6 h-6 text-amber-600 dark:text-amber-400 mx-auto mb-2" />
              <span className="text-xs text-slate-400 block">إجمالي التنزيلات للملفات</span>
              <span className="text-2xl font-bold text-slate-800 dark:text-amber-100 mt-1 block">
                {stats.totalDownloads.toLocaleString('ar-EG')}
              </span>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl text-center">
              <BarChart3 className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <span className="text-xs text-slate-400 block">إجمالي عناصر المحتوى</span>
              <span className="text-2xl font-bold text-slate-800 dark:text-amber-100 mt-1 block">
                {(Object.values(stats.contentCounts) as number[]).reduce((a, b) => a + b, 0)}
              </span>
            </div>
          </div>

          {/* Bar Chart representing Categories */}
          <div>
            <h4 className="text-sm font-semibold text-slate-700 dark:text-amber-100 mb-4 flex items-center gap-1.5">
              📊 توزيع المحتوى عبر الأقسام
            </h4>
            <div className="space-y-3.5 bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
              {[
                { label: 'محاضرات صوتية', val: stats.contentCounts.audios, max: 10, color: 'bg-emerald-600' },
                { label: 'قرآن كريم صوتي', val: stats.contentCounts.quranAudios, max: 10, color: 'bg-amber-500' },
                { label: 'محاضرات مرئية', val: stats.contentCounts.videos, max: 10, color: 'bg-blue-500' },
                { label: 'القرآن الكريم فيديو', val: stats.contentCounts.quranVideos, max: 10, color: 'bg-indigo-500' },
                { label: 'فيديوهات الأنشطة', val: stats.contentCounts.activities, max: 10, color: 'bg-purple-500' },
              ].map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span>{item.label}</span>
                    <span>{item.val} عنصر</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${item.color} rounded-full`} 
                      style={{ width: `${Math.min(100, (item.val / (item.max || 1)) * 100)}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Popular Content */}
          <div>
            <h4 className="text-sm font-semibold text-slate-700 dark:text-amber-100 mb-3">
              🔥 المحتوى الأكثر رواجاً ومتابعة
            </h4>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
              {stats.popularItems.map((item, idx) => (
                <div key={idx} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <h5 className="font-semibold text-slate-800 dark:text-amber-100 text-xs sm:text-sm truncate">{item.title}</h5>
                      <p className="text-[10px] text-slate-400 mt-0.5">{item.author} • {item.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {item.views}</span>
                    <span className="flex items-center gap-1"><Download className="w-3.5 h-3.5" /> {item.downloads}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Contents: Broadcast Push Alert */}
      {activeTab === 'broadcast' && (
        <div>
          <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-2xl border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-300 text-xs mb-6 flex gap-3">
            <Info className="w-5 h-5 flex-shrink-0" />
            <p className="leading-relaxed">
              <strong>بث مباشر:</strong> تتيح لك هذه الصفحة إرسال إشعار فوري منبثق لجميع المستخدمين المتواجدين حالياً على التطبيق بالإضافة إلى حفظ الإشعار في أرشيف الإشعارات العام.
            </p>
          </div>

          <form onSubmit={handleSendBroadcast} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">عنوان الإشعار *</label>
              <input
                id="broadcast-title"
                type="text"
                placeholder="مثال: تبكير موعد درس السيرة النبوية اليوم"
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">نص الإشعار التفصيلي *</label>
              <textarea
                id="broadcast-body"
                placeholder="مثال: يرجى العلم أنه تم نقل الدرس إلى بعد صلاة المغرب مباشرة لفضيلة الشيخ عثمان الخميس. نأمل حضوركم وتعميم الخبر..."
                value={notifBody}
                onChange={(e) => setNotifBody(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-sm outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <button
              id="btn-broadcast-submit"
              type="submit"
              className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/10 hover:shadow-amber-500/25 transition active:scale-95 text-sm flex items-center gap-2"
            >
              <BellRing className="w-4 h-4 animate-bounce" /> بث الإشعار لجميع طلاب الحلقات
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
