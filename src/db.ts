import {
  AudioLecture,
  QuranAudio,
  VideoLecture,
  QuranVideo,
  ActivityVideo,
  FavoriteItem,
  NotificationItem,
  DownloadItem,
  User
} from './types';
import {
  initialAudioLectures,
  initialQuranAudio,
  initialVideoLectures,
  initialQuranVideos,
  initialActivities,
  initialNotifications
} from './data';

// Helper to initialize and retrieve items from localStorage
function getStoredItem<T>(key: string, defaultValue: T): T {
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(stored) as T;
  } catch {
    return defaultValue;
  }
}

function setStoredItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const db = {
  // --- AUTH ---
  getCurrentUser(): User | null {
    return getStoredItem<User | null>('mosque_user', null);
  },

  setCurrentUser(user: User | null): void {
    setStoredItem<User | null>('mosque_user', user);
  },

  // --- AUDIO LECTURES ---
  getAudioLectures(): AudioLecture[] {
    return getStoredItem<AudioLecture[]>('mosque_audio_lectures', initialAudioLectures);
  },

  saveAudioLectures(items: AudioLecture[]): void {
    setStoredItem<AudioLecture[]>('mosque_audio_lectures', items);
  },

  addAudioLecture(item: Omit<AudioLecture, 'id' | 'downloads' | 'views'>): AudioLecture {
    const list = this.getAudioLectures();
    const newItem: AudioLecture = {
      ...item,
      id: `audio-${Date.now()}`,
      downloads: 0,
      views: 0
    };
    list.unshift(newItem);
    this.saveAudioLectures(list);
    
    // Add auto-notification
    this.addNotification(
      `محاضرة صوتية جديدة: ${newItem.title}`,
      `أضيفت محاضرة جديدة فضيلة الشيخ ${newItem.sheikh}. انقر للاستماع الآن.`
    );
    return newItem;
  },

  updateAudioLecture(updated: AudioLecture): void {
    const list = this.getAudioLectures();
    const index = list.findIndex(i => i.id === updated.id);
    if (index !== -1) {
      list[index] = updated;
      this.saveAudioLectures(list);
    }
  },

  deleteAudioLecture(id: string): void {
    const list = this.getAudioLectures();
    this.saveAudioLectures(list.filter(i => i.id !== id));
    this.removeFavorite('audio_lecture', id);
    this.removeDownload(id);
  },

  incrementAudioLectureViews(id: string): void {
    const list = this.getAudioLectures();
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index].views += 1;
      this.saveAudioLectures(list);
    }
  },

  incrementAudioLectureDownloads(id: string): void {
    const list = this.getAudioLectures();
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index].downloads += 1;
      this.saveAudioLectures(list);
    }
  },

  // --- QURAN AUDIO ---
  getQuranAudio(): QuranAudio[] {
    return getStoredItem<QuranAudio[]>('mosque_quran_audio', initialQuranAudio);
  },

  saveQuranAudio(items: QuranAudio[]): void {
    setStoredItem<QuranAudio[]>('mosque_quran_audio', items);
  },

  addQuranAudio(item: Omit<QuranAudio, 'id' | 'downloads' | 'views'>): QuranAudio {
    const list = this.getQuranAudio();
    const newItem: QuranAudio = {
      ...item,
      id: `quran-a-${Date.now()}`,
      downloads: 0,
      views: 0
    };
    list.unshift(newItem);
    this.saveQuranAudio(list);

    this.addNotification(
      `سورة قرآنية جديدة: سورة ${newItem.surahName}`,
      `تلاوة عطرة جديدة بصوت القارئ ${newItem.reader}. استمع الآن.`
    );
    return newItem;
  },

  updateQuranAudio(updated: QuranAudio): void {
    const list = this.getQuranAudio();
    const index = list.findIndex(i => i.id === updated.id);
    if (index !== -1) {
      list[index] = updated;
      this.saveQuranAudio(list);
    }
  },

  deleteQuranAudio(id: string): void {
    const list = this.getQuranAudio();
    this.saveQuranAudio(list.filter(i => i.id !== id));
    this.removeFavorite('quran_audio', id);
    this.removeDownload(id);
  },

  incrementQuranAudioViews(id: string): void {
    const list = this.getQuranAudio();
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index].views += 1;
      this.saveQuranAudio(list);
    }
  },

  incrementQuranAudioDownloads(id: string): void {
    const list = this.getQuranAudio();
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index].downloads += 1;
      this.saveQuranAudio(list);
    }
  },

  // --- VIDEO LECTURES ---
  getVideoLectures(): VideoLecture[] {
    return getStoredItem<VideoLecture[]>('mosque_video_lectures', initialVideoLectures);
  },

  saveVideoLectures(items: VideoLecture[]): void {
    setStoredItem<VideoLecture[]>('mosque_video_lectures', items);
  },

  addVideoLecture(item: Omit<VideoLecture, 'id' | 'views'>): VideoLecture {
    const list = this.getVideoLectures();
    const newItem: VideoLecture = {
      ...item,
      id: `video-${Date.now()}`,
      views: 0
    };
    list.unshift(newItem);
    this.saveVideoLectures(list);

    this.addNotification(
      `محاضرة مرئية جديدة: ${newItem.title}`,
      `تمت إضافة مقطع مرئي جديد للشيخ ${newItem.sheikh}. شاهد الآن في التطبيق.`
    );
    return newItem;
  },

  updateVideoLecture(updated: VideoLecture): void {
    const list = this.getVideoLectures();
    const index = list.findIndex(i => i.id === updated.id);
    if (index !== -1) {
      list[index] = updated;
      this.saveVideoLectures(list);
    }
  },

  deleteVideoLecture(id: string): void {
    const list = this.getVideoLectures();
    this.saveVideoLectures(list.filter(i => i.id !== id));
    this.removeFavorite('video_lecture', id);
    this.removeDownload(id);
  },

  incrementVideoLectureViews(id: string): void {
    const list = this.getVideoLectures();
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index].views += 1;
      this.saveVideoLectures(list);
    }
  },

  // --- QURAN VIDEO ---
  getQuranVideos(): QuranVideo[] {
    return getStoredItem<QuranVideo[]>('mosque_quran_video', initialQuranVideos);
  },

  saveQuranVideos(items: QuranVideo[]): void {
    setStoredItem<QuranVideo[]>('mosque_quran_video', items);
  },

  addQuranVideo(item: Omit<QuranVideo, 'id' | 'views'>): QuranVideo {
    const list = this.getQuranVideos();
    const newItem: QuranVideo = {
      ...item,
      id: `quran-v-${Date.now()}`,
      views: 0
    };
    list.unshift(newItem);
    this.saveQuranVideos(list);

    this.addNotification(
      `تلاوة مرئية جديدة: ${newItem.surahName}`,
      `تلاوة مرئية مباركة بصوت القارئ ${newItem.reader}. شاهدها الآن.`
    );
    return newItem;
  },

  updateQuranVideo(updated: QuranVideo): void {
    const list = this.getQuranVideos();
    const index = list.findIndex(i => i.id === updated.id);
    if (index !== -1) {
      list[index] = updated;
      this.saveQuranVideos(list);
    }
  },

  deleteQuranVideo(id: string): void {
    const list = this.getQuranVideos();
    this.saveQuranVideos(list.filter(i => i.id !== id));
    this.removeFavorite('quran_video', id);
  },

  incrementQuranVideoViews(id: string): void {
    const list = this.getQuranVideos();
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index].views += 1;
      this.saveQuranVideos(list);
    }
  },

  // --- ACTIVITY VIDEOS ---
  getActivities(): ActivityVideo[] {
    return getStoredItem<ActivityVideo[]>('mosque_activities', initialActivities);
  },

  saveActivities(items: ActivityVideo[]): void {
    setStoredItem<ActivityVideo[]>('mosque_activities', items);
  },

  addActivity(item: Omit<ActivityVideo, 'id' | 'views'>): ActivityVideo {
    const list = this.getActivities();
    const newItem: ActivityVideo = {
      ...item,
      id: `act-${Date.now()}`,
      views: 0
    };
    list.unshift(newItem);
    this.saveActivities(list);

    this.addNotification(
      `نشاط جديد في المسجد: ${newItem.title}`,
      `تم نشر تغطية مرئية جديدة لنشاط [${newItem.category}] في حلقات مسجد الفجير.`
    );
    return newItem;
  },

  updateActivity(updated: ActivityVideo): void {
    const list = this.getActivities();
    const index = list.findIndex(i => i.id === updated.id);
    if (index !== -1) {
      list[index] = updated;
      this.saveActivities(list);
    }
  },

  deleteActivity(id: string): void {
    const list = this.getActivities();
    this.saveActivities(list.filter(i => i.id !== id));
    this.removeFavorite('activity', id);
  },

  incrementActivityViews(id: string): void {
    const list = this.getActivities();
    const index = list.findIndex(i => i.id === id);
    if (index !== -1) {
      list[index].views += 1;
      this.saveActivities(list);
    }
  },

  // --- FAVORITES ---
  getFavorites(): FavoriteItem[] {
    return getStoredItem<FavoriteItem[]>('mosque_favorites', []);
  },

  toggleFavorite(type: FavoriteItem['type'], itemId: string): boolean {
    const list = this.getFavorites();
    const index = list.findIndex(i => i.type === type && i.itemId === itemId);
    let isFavNow = false;
    if (index !== -1) {
      list.splice(index, 1);
    } else {
      list.push({
        id: `fav-${Date.now()}`,
        type,
        itemId
      });
      isFavNow = true;
    }
    setStoredItem<FavoriteItem[]>('mosque_favorites', list);
    return isFavNow;
  },

  isFavorite(type: FavoriteItem['type'], itemId: string): boolean {
    const list = this.getFavorites();
    return list.some(i => i.type === type && i.itemId === itemId);
  },

  removeFavorite(type: FavoriteItem['type'], itemId: string): void {
    const list = this.getFavorites();
    setStoredItem<FavoriteItem[]>('mosque_favorites', list.filter(i => !(i.type === type && i.itemId === itemId)));
  },

  // --- NOTIFICATIONS ---
  getNotifications(): NotificationItem[] {
    return getStoredItem<NotificationItem[]>('mosque_notifications', initialNotifications);
  },

  addNotification(title: string, body: string): NotificationItem {
    const list = this.getNotifications();
    const date = new Date();
    const dateStr = `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
    const newItem: NotificationItem = {
      id: `notif-${Date.now()}`,
      title,
      body,
      date: dateStr
    };
    list.unshift(newItem);
    setStoredItem<NotificationItem[]>('mosque_notifications', list);

    // Trigger local push notification alert style in UI
    window.dispatchEvent(new CustomEvent('mosque_new_notification', { detail: newItem }));

    return newItem;
  },

  deleteNotification(id: string): void {
    const list = this.getNotifications();
    setStoredItem<NotificationItem[]>('mosque_notifications', list.filter(i => i.id !== id));
  },

  // --- DOWNLOADS (Offline Sim) ---
  getDownloads(): DownloadItem[] {
    return getStoredItem<DownloadItem[]>('mosque_downloads', []);
  },

  addDownload(item: Omit<DownloadItem, 'dateAdded'>): void {
    const list = this.getDownloads();
    if (list.some(i => i.id === item.id)) return;
    const date = new Date();
    const dateStr = `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
    list.unshift({
      ...item,
      dateAdded: dateStr
    });
    setStoredItem<DownloadItem[]>('mosque_downloads', list);
  },

  removeDownload(id: string): void {
    const list = this.getDownloads();
    setStoredItem<DownloadItem[]>('mosque_downloads', list.filter(i => i.id !== id));
  },

  isDownloaded(id: string): boolean {
    const list = this.getDownloads();
    return list.some(i => i.id === id);
  },

  // --- SEARCH ALL ---
  searchAll(query: string) {
    if (!query.trim()) return { audios: [], quranAudios: [], videos: [], quranVideos: [], activities: [] };
    const q = query.toLowerCase();
    
    const audios = this.getAudioLectures().filter(i => 
      i.title.toLowerCase().includes(q) || 
      i.sheikh.toLowerCase().includes(q) || 
      i.description.toLowerCase().includes(q)
    );

    const quranAudios = this.getQuranAudio().filter(i => 
      i.surahName.toLowerCase().includes(q) || 
      i.reader.toLowerCase().includes(q)
    );

    const videos = this.getVideoLectures().filter(i => 
      i.title.toLowerCase().includes(q) || 
      i.sheikh.toLowerCase().includes(q) || 
      i.description.toLowerCase().includes(q)
    );

    const quranVideos = this.getQuranVideos().filter(i => 
      i.surahName.toLowerCase().includes(q) || 
      i.reader.toLowerCase().includes(q)
    );

    const activities = this.getActivities().filter(i => 
      i.title.toLowerCase().includes(q) || 
      i.description.toLowerCase().includes(q) ||
      i.category.toLowerCase().includes(q)
    );

    return { audios, quranAudios, videos, quranVideos, activities };
  },

  // --- TOTAL STATS (FOR ADMIN) ---
  getStats() {
    const audios = this.getAudioLectures();
    const quranAudios = this.getQuranAudio();
    const videos = this.getVideoLectures();
    const quranVideos = this.getQuranVideos();
    const activities = this.getActivities();
    const downloads = this.getDownloads();

    const totalViews = 
      audios.reduce((sum, i) => sum + i.views, 0) +
      quranAudios.reduce((sum, i) => sum + i.views, 0) +
      videos.reduce((sum, i) => sum + i.views, 0) +
      quranVideos.reduce((sum, i) => sum + i.views, 0) +
      activities.reduce((sum, i) => sum + i.views, 0);

    const totalDownloads = 
      audios.reduce((sum, i) => sum + i.downloads, 0) +
      quranAudios.reduce((sum, i) => sum + i.downloads, 0) +
      downloads.length; // Active user offline simulations

    return {
      contentCounts: {
        audios: audios.length,
        quranAudios: quranAudios.length,
        videos: videos.length,
        quranVideos: quranVideos.length,
        activities: activities.length
      },
      totalViews,
      totalDownloads,
      popularItems: [
        ...audios.map(i => ({ title: i.title, author: i.sheikh, views: i.views, downloads: i.downloads, type: 'محاضرة صوتية' })),
        ...quranAudios.map(i => ({ title: `سورة ${i.surahName}`, author: i.reader, views: i.views, downloads: i.downloads, type: 'قرآن صوتي' })),
        ...videos.map(i => ({ title: i.title, author: i.sheikh, views: i.views, downloads: 0, type: 'فيديو محاضرة' })),
      ].sort((a, b) => b.views - a.views).slice(0, 5)
    };
  }
};
