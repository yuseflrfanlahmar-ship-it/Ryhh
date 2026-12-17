export interface User {
  uid: string;
  email: string;
  displayName?: string;
  isAdmin: boolean;
}

export interface AudioLecture {
  id: string;
  title: string;
  sheikh: string;
  description: string;
  duration: string; // e.g., "45:30"
  url: string; // URL to mp3
  coverUrl?: string;
  downloads: number;
  views: number;
  canDownload: boolean;
}

export interface QuranAudio {
  id: string;
  surahName: string;
  surahNumber: number;
  reader: string;
  url: string; // URL to mp3
  downloads: number;
  views: number;
}

export interface VideoLecture {
  id: string;
  title: string;
  sheikh: string;
  description: string;
  url: string; // Video URL (YouTube embed or direct mp4)
  coverUrl?: string;
  views: number;
  canDownload: boolean;
}

export interface QuranVideo {
  id: string;
  surahName: string;
  reader: string;
  url: string; // Video URL (YouTube embed or direct mp4)
  coverUrl?: string;
  views: number;
}

export interface ActivityVideo {
  id: string;
  title: string;
  description: string;
  category: 'دورة' | 'مسابقة' | 'مخيم' | 'رحلة' | 'نشاط عام';
  url: string; // Video URL
  coverUrl?: string;
  date: string;
  views: number;
}

export interface FavoriteItem {
  id: string;
  type: 'audio_lecture' | 'quran_audio' | 'video_lecture' | 'quran_video' | 'activity';
  itemId: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  date: string;
}

export interface DownloadItem {
  id: string; // Matches content ID
  type: 'audio_lecture' | 'quran_audio' | 'video_lecture';
  title: string;
  sheikhOrReader: string;
  dateAdded: string;
  url: string;
}
