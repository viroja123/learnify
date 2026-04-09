import { NotificationService } from '@/services/notifications';
import { AppStorageService } from '@/services/storage';
import { create } from 'zustand';

interface BookmarkState {
  bookmarks: string[]; // store course IDs
  isLoading: boolean;
  addBookmark: (id: string) => Promise<void>;
  removeBookmark: (id: string) => Promise<void>;
  hydrateBookmarks: () => Promise<void>;
}

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
  bookmarks: [],
  isLoading: true,

  addBookmark: async (id) => {
    if (get().bookmarks.includes(id)) return;
    const newBookmarks = [...get().bookmarks, id];
    set({ bookmarks: newBookmarks });
    await AppStorageService.setItem('BOOKMARKS', JSON.stringify(newBookmarks));
    console.log("newBookmark",newBookmarks)
    if (newBookmarks.length === 5) {
      await NotificationService.scheduleBookmarkMilestoneNotification();
    }
  },

  removeBookmark: async (id) => {
    const newBookmarks = get().bookmarks.filter(b => b !== id);
    set({ bookmarks: newBookmarks });
    await AppStorageService.setItem('BOOKMARKS', JSON.stringify(newBookmarks));
  },

  hydrateBookmarks: async () => {
    set({ isLoading: true });
    try {
      const stored = await AppStorageService.getItem('BOOKMARKS');
      if (stored) {
        set({ bookmarks: JSON.parse(stored) });
      }
    } catch(e) {
      console.error(e);
    } finally {
      set({ isLoading: false });
    }
  }
}));
