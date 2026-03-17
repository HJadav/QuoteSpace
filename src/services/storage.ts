import AsyncStorage from '@react-native-async-storage/async-storage';
import { Quote } from '../types';

export const StorageService = {
  getFavorites: async (): Promise<Quote[]> => {
    try {
      const json = await AsyncStorage.getItem('favorites');
      return json ? JSON.parse(json) as Quote[] : [];
    } catch {
      return [];
    }
  },

  addFavorite: async (quote: Quote): Promise<void> => {
    const favorites = await StorageService.getFavorites();
    // Use quote + author as unique key (more reliable than quote alone)
    const quoteKey = `${quote.quote}-${quote.author}`;
    if (!favorites.find(f => `${f.quote}-${f.author}` === quoteKey)) {
      await AsyncStorage.setItem(
        'favorites',
        JSON.stringify([...favorites, quote])
      );
    }
  },

  removeFavorite: async (quote: Quote): Promise<void> => {
    const favorites = await StorageService.getFavorites();
    const quoteKey = `${quote.quote}-${quote.author}`;
    const filtered = favorites.filter(f => `${f.quote}-${f.author}` !== quoteKey);
    await AsyncStorage.setItem('favorites', JSON.stringify(filtered));
  },

  isFavorite: async (quote: Quote): Promise<boolean> => {
    const favorites = await StorageService.getFavorites();
    const quoteKey = `${quote.quote}-${quote.author}`;
    return favorites.some(f => `${f.quote}-${f.author}` === quoteKey);
  },
};
