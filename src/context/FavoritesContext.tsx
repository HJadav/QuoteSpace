import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StorageService } from '../services/storage';
import { Quote } from '../types';

interface FavoritesContextType {
  favorites: Quote[];
  refreshFavorites: () => Promise<void>;
  isFavorite: (quote: Quote) => Promise<boolean>;
  toggleFavorite: (quote: Quote) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Quote[]>([]);

  const refreshFavorites = async () => {
    const data = await StorageService.getFavorites();
    setFavorites(data);
  };

  const isFavorite = async (quote: Quote): Promise<boolean> => {
    return StorageService.isFavorite(quote);
  };

  const toggleFavorite = async (quote: Quote) => {
    const currentIsFav = await isFavorite(quote);
    if (currentIsFav) {
      await StorageService.removeFavorite(quote);
    } else {
      await StorageService.addFavorite(quote);
    }
    await refreshFavorites(); // INSTANT global update
  };

  useEffect(() => {
    refreshFavorites();
  }, []);

  return (
    <FavoritesContext.Provider value={{ favorites, refreshFavorites, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used within FavoritesProvider');
  return context;
};
