import { AudioLecture, QuranAudio, VideoLecture, QuranVideo, ActivityVideo } from './types';

export const initialAudioLectures: AudioLecture[] = [
  {
    id: 'audio-1',
    title: 'أهمية العلم والعمل به في الإسلام',
    sheikh: 'الشيخ صالح الفوزان',
    description: 'خطبة قيمة تشرح منزلة العلم في الإسلام والواجب العملي المترتب على طلاب العلم الشرعي.',
    duration: '28:15',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Premium sample audio
    coverUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
    downloads: 142,
    views: 450,
    canDownload: true
  },
  {
    id: 'audio-2',
    title: 'سلسلة تدبر القرآن الكريم - الحلقة الأولى',
    sheikh: 'الشيخ ناصر العمر',
    description: 'مقدمة منهجية في كيفية تدبر آيات كتاب الله عز وجل واستخراج الكنوز والفوائد الإيمانية والعملية.',
    duration: '42:10',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1609599006353-e629f1d00f18?auto=format&fit=crop&q=80&w=400',
    downloads: 89,
    views: 290,
    canDownload: true
  },
  {
    id: 'audio-3',
    title: 'تربية الأبناء على حب الصلاة ومسجد الفجير',
    sheikh: 'الشيخ محمد راتب النابلسي',
    description: 'نصائح وتوجيهات عملية للآباء لتعزيز محبة المسجد وحلقات التحفيظ في نفوس الناشئة.',
    duration: '35:40',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80&w=400',
    downloads: 210,
    views: 612,
    canDownload: false
  },
  {
    id: 'audio-4',
    title: 'السيرة النبوية: الهجرة إلى المدينة المنورة',
    sheikh: 'الشيخ عثمان الخميس',
    description: 'تفصيل دقيق لأحداث الهجرة النبوية الشريفة والدروس والفوائد المستخرجة منها لبناء الفرد والمجتمع.',
    duration: '50:00',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=400',
    downloads: 315,
    views: 890,
    canDownload: true
  }
];

export const initialQuranAudio: QuranAudio[] = [
  {
    id: 'quran-a-1',
    surahName: 'الفاتحة',
    surahNumber: 1,
    reader: 'الشيخ ماهر المعيقلي',
    url: 'https://server12.mp3quran.net/maher/001.mp3',
    downloads: 450,
    views: 1200
  },
  {
    id: 'quran-a-2',
    surahName: 'الكهف',
    surahNumber: 18,
    reader: 'الشيخ ياسر الدوسري',
    url: 'https://server11.mp3quran.net/yasser/018.mp3',
    downloads: 830,
    views: 2400
  },
  {
    id: 'quran-a-3',
    surahName: 'يس',
    surahNumber: 36,
    reader: 'الشيخ عبد الرحمن السديس',
    url: 'https://server11.mp3quran.net/sds/036.mp3',
    downloads: 512,
    views: 1350
  },
  {
    id: 'quran-a-4',
    surahName: 'الملك',
    surahNumber: 67,
    reader: 'الشيخ عبد الباسط عبد الصمد',
    url: 'https://server7.mp3quran.net/basit/067.mp3',
    downloads: 990,
    views: 3100
  },
  {
    id: 'quran-a-5',
    surahName: 'النبأ',
    surahNumber: 78,
    reader: 'الشيخ ماهر المعيقلي',
    url: 'https://server12.mp3quran.net/maher/078.mp3',
    downloads: 240,
    views: 650
  }
];

export const initialVideoLectures: VideoLecture[] = [
  {
    id: 'video-1',
    title: 'قصص وعبر من حياة الصحابة الكرام',
    sheikh: 'الشيخ عثمان الخميس',
    description: 'مقطع مرئي رائع يستعرض مواقف خالدة من حياة جيل الصحابة رضوان الله عليهم واستنباط العبر الإيمانية والتربوية.',
    url: 'https://www.youtube.com/embed/SOfp-N0LofQ', // Beautiful Islamic Clip
    coverUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
    views: 540,
    canDownload: false
  },
  {
    id: 'video-2',
    title: 'كيف تخشع في صلاتك وتستشعر الطمأنينة؟',
    sheikh: 'الشيخ محمد راتب النابلسي',
    description: 'خطوات قلبية وعملية تعين المؤمن على تحقيق الخشوع والتركيز في الصلاة للوصول إلى راحة البال والسكينة.',
    url: 'https://www.youtube.com/embed/pCHYxHlB80A',
    coverUrl: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80&w=400',
    views: 320,
    canDownload: true
  },
  {
    id: 'video-3',
    title: 'فضل ليلة القدر والاجتهاد في العشر الأواخر',
    sheikh: 'الشيخ صالح المغامسي',
    description: 'محاضرة مؤثرة تتناول فضل الليالي المباركة وأهمية التضرع والعبادة في ختام شهر رمضان الفضيل.',
    url: 'https://www.youtube.com/embed/IofCshW8Tvs',
    coverUrl: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=400',
    views: 890,
    canDownload: true
  }
];

export const initialQuranVideos: QuranVideo[] = [
  {
    id: 'quran-v-1',
    surahName: 'سورة البقرة كاملة بصوت عذب طاردة للشياطين',
    reader: 'الشيخ ماهر المعيقلي',
    url: 'https://www.youtube.com/embed/A1MvA7Kq2nE',
    coverUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
    views: 12500
  },
  {
    id: 'quran-v-2',
    surahName: 'تلاوة خاشعة لما تيسر من سورة الكهف',
    reader: 'الشيخ ياسر الدوسري',
    url: 'https://www.youtube.com/embed/M0T_g9mO64Y',
    coverUrl: 'https://images.unsplash.com/photo-1609599006353-e629f1d00f18?auto=format&fit=crop&q=80&w=400',
    views: 7800
  },
  {
    id: 'quran-v-3',
    surahName: 'سورة الرحمن والواقعة والملك - تلاوة مباركة',
    reader: 'الشيخ عبد الرحمن السديس',
    url: 'https://www.youtube.com/embed/t089_11qI7E',
    coverUrl: 'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80&w=400',
    views: 9400
  }
];

export const initialActivities: ActivityVideo[] = [
  {
    id: 'act-1',
    title: 'الحفل الختامي لـحلقات تحفيظ مسجد الفجير لعام ١٤٤٧ هـ',
    description: 'تغطية مرئية شاملة لتكريم الطلاب المتميزين وحفظة كتاب الله الكريم بحضور وجهاء المنطقة والمشرفين.',
    category: 'نشاط عام',
    url: 'https://www.youtube.com/embed/SOfp-N0LofQ',
    coverUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=400',
    date: '٢٠٢٦/٠٥/١٥',
    views: 340
  },
  {
    id: 'act-2',
    title: 'انطلاق مسابقة المغفور له بإذن الله لحفظ القرآن',
    description: 'إعلان تفاصيل المسابقة السنوية وفروعها المختلفة للطلاب والناشئة، وطرق التسجيل والجوائز القيمة المخصصة للفائزين.',
    category: 'مسابقة',
    url: 'https://www.youtube.com/embed/pCHYxHlB80A',
    coverUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
    date: '٢٠٢٦/٠٦/٠١',
    views: 185
  },
  {
    id: 'act-3',
    title: 'المخيم الإيماني الرمضاني الأول لشباب الحلقات',
    description: 'توثيق لفعاليات المخيم الرمضاني الذي شمل الإفطار الجماعي والخواطر الإيمانية والأنشطة الرياضية والمسابقات الثقافية.',
    category: 'مخيم',
    url: 'https://www.youtube.com/embed/IofCshW8Tvs',
    coverUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=400',
    date: '٢٠٢٦/٠٣/٢٠',
    views: 290
  }
];

export const initialNotifications = [
  {
    id: 'notif-1',
    title: 'مرحباً بكم في تطبيق مسجد الفجير',
    body: 'تم إطلاق التطبيق رسمياً لمتابعة محاضرات وتحفيظ مسجد الفجير المباركة. نسأل الله القبول للجميع.',
    date: '٢٠٢٦/٠٧/١٠'
  },
  {
    id: 'notif-2',
    title: 'محاضرة جديدة للشيخ عثمان الخميس',
    body: 'تمت إضافة محاضرة "السيرة النبوية: الهجرة إلى المدينة" بقسم المحاضرات الصوتية. بادر بالاستماع والتدبر.',
    date: '٢٠٢٦/٠٧/١١'
  }
];
