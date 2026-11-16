/** Пак обоев — отдельный товар, не входящий в Premium. */
export interface PackWallpaper {
  id: string;
  title: string;
  type: string;
  mediaType: 'video' | 'image';
  isVideo: boolean;
  category: string;
  categoryName: string;
  fileUrl: string | null;
  thumbnailUrl: string | null;
  description: string;
  author: string | null;
  likesCount: number;
  createdAt: string | null;
}

export interface Pack {
  id: number;
  title: string;
  description: string;
  price: number;
  priceText: string;
  coverUrl: string | null;
  isVisible: boolean;
  wallpapersCount: number;
  wallpapers: PackWallpaper[];
  createdAt: string | null;
}
