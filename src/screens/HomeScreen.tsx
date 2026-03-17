import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { fetchDailyQuote } from '../services/quotesApi';
import { QuoteCard } from '../components/QuoteCard';
import { StorageService } from '../services/storage';
import Share from 'react-native-share';
import { Quote } from '../types';

export const HomeScreen: React.FC = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page] = useState(0); // Can add page tracking later

  const loadQuotes = useCallback(async (isRefresh = false, isLoadMore = false) => {
    if (isLoadMore) setLoadingMore(true);
    else if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const newQuotes = await fetchDailyQuote();
      setQuotes(prev => isRefresh ? newQuotes : [...prev, ...newQuotes]);
      setHasMore(newQuotes.length > 0);
    } catch (error) {
      console.error('Error loading quotes:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadQuotes();
  }, []);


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

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#667eea" />
      </View>
    );
  };

  if (loading && quotes.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  return (
    <FlatList
      data={quotes}
      renderItem={renderQuote}
      keyExtractor={(item, index) => `${item.quote.substring(0, 20)}-${index}`}
      refreshControl={
        <RefreshControl 
          refreshing={refreshing} 
          onRefresh={() => loadQuotes(true, false)}
          colors={['#667eea']}
        />
      }
      onEndReached={() => hasMore && !loadingMore && loadQuotes(false, true)}
      onEndReachedThreshold={0.1}
      ListFooterComponent={renderFooter}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 10,
    backgroundColor: '#f5f5f5',
    paddingBottom: 100,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
});
