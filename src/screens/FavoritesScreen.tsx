import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert
} from 'react-native';
import Share from 'react-native-share';
import { StorageService } from '../services/storage';
import { Quote } from '../types';
import { QuoteCard } from '../components/QuoteCard';
import { useFavorites } from '../context/FavoritesContext';
import { useFocusEffect } from '@react-navigation/native';

export const FavoritesScreen: React.FC = () => {
  const { favorites, refreshFavorites } = useFavorites();

  useFocusEffect(
    useCallback(() => {
      refreshFavorites();
    }, [])
  );


  const removeFavorite = async (quote: Quote) => {
    Alert.alert(
      'Remove Favorite',
      'Remove this quote from favorites?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await StorageService.removeFavorite(quote);
            await refreshFavorites(); // INSTANT update
          },
        },
      ]
    );
  };

  const shareQuote = async (quote: Quote) => {
    await Share.open({
      message: `"${quote.quote}" - ${quote.author}`,
    });
  };

  const renderQuote = ({ item }: { item: Quote }) => (
    <QuoteCard
      quote={item}
      onShare={() => shareQuote(item)}
    />
  );


  return (
    <View style={styles.container}>
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No favorites yet</Text>
          <Text style={styles.emptySubtext}>
            Tap the heart icon on Home screen to save quotes
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderQuote}
          keyExtractor={(item, index) => `${item.quote.substring(0, 10)}-${index}`}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});
