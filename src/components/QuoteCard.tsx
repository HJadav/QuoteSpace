import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Share } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Quote } from '../types';
import { useFavorites } from '../context/FavoritesContext';

interface Props {
  quote: Quote;
  onShare: () => void;
}

export const QuoteCard: React.FC<Props> = ({
  quote,
  onShare,
}) => {
   const { isFavorite, toggleFavorite } = useFavorites();
  const [localIsFavorite, setLocalIsFavorite] = useState(false);

  useEffect(() => {
    isFavorite(quote).then(setLocalIsFavorite);
  }, [quote.quote]);

  const handleToggle = async () => {
    setLocalIsFavorite(!localIsFavorite); // Optimistic
    await toggleFavorite(quote); // Global sync
  };
  return (
    <LinearGradient colors={['#667eea', '#764ba2']} style={styles.container}>
      <Text style={styles.quote}>"{quote.quote}"</Text>
      <Text style={styles.author}>- {quote.author}</Text>
      <View style={styles.actions}>
        <TouchableOpacity onPress={handleToggle} style={styles.button}>
          <Text style={[styles.buttonText, localIsFavorite && styles.favoriteText]}>
            {localIsFavorite ? '❤️' : '🤍'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onShare} style={styles.button}>
          <Text style={styles.buttonText}>📤</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { padding: 30, borderRadius: 20, margin: 20, alignItems: 'center' },
  quote: { fontSize: 20, color: 'white', textAlign: 'center', marginBottom: 10 },
  author: { fontSize: 18, color: 'rgba(255,255,255,0.9)', marginBottom: 20 },
  actions: { flexDirection: 'row', gap: 20 },
  button: { padding: 12 },
  buttonText: { fontSize: 24 },
  favoriteText: { color: '#ffd700' },
});
