import { IconSymbol } from '@/components/ui/icon-symbol';
import { CourseApi } from '@/features/courses/api/courseApi';
import { StorageService } from '@/services/storage';
import { useBookmarkStore } from '@/store/course';
import { LegendList } from '@legendapp/list';
import NetInfo from '@react-native-community/netinfo';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function CourseCatalogScreen() {
  const [courses, setCourses] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isOffline, setIsOffline] = useState(false);

  const { bookmarks, addBookmark, removeBookmark, hydrateBookmarks } = useBookmarkStore();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(!state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    hydrateBookmarks();
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const fetchData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      if (isOffline) {
        const cached = await StorageService.getItem('CACHED_COURSES');
        if (cached) setCourses(JSON.parse(cached));
      } else {
        const [courseRes, instRes] = await Promise.all([
          CourseApi.getCourses(1, 20),
          CourseApi.getInstructors(1, 20)
        ]);

        let fetchedCourses = courseRes?.data?.data || courseRes?.data || [];
        const fetchedInst = instRes?.data?.data || instRes?.data || [];

        if (debouncedSearch) {
          fetchedCourses = fetchedCourses.filter((c: any) =>
            c.title?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            c.description?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            c.name?.toLowerCase().includes(debouncedSearch.toLowerCase())
          );
        }

        setCourses(fetchedCourses);
        setInstructors(fetchedInst);

        await StorageService.setItem('CACHED_COURSES', JSON.stringify(fetchedCourses));
        await StorageService.setItem('CACHED_INSTRUCTORS', JSON.stringify(fetchedInst));
      }
    } catch (error) {
      console.error(error);
      const cached = await StorageService.getItem('CACHED_COURSES');
      if (cached) setCourses(JSON.parse(cached));
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  }, [debouncedSearch, isOffline]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleBookmark = useCallback((id: string) => {
    if (bookmarks.includes(id)) {
      removeBookmark(id);
    } else {
      addBookmark(id);
    }
  }, [bookmarks, addBookmark, removeBookmark]);

  const renderItem = useCallback(({ item, index }: any) => {
    const isBookmarked = bookmarks.includes(item.id?.toString());
    const instructor = instructors[index % (instructors.length || 1)] || { name: { first: 'John', last: 'Doe' } };

    return (
      <TouchableOpacity
        className="bg-slate-800 rounded-2xl p-4 mb-4 flex-row border border-slate-700 shadow-sm active:scale-[0.98] transition-transform"
        onPress={() => router.push(`/course/${item.id}`)}
        style={{borderWidth:1,marginVertical:10,marginHorizontal:10,paddingHorizontal:10,borderRadius:10}}
      >
        <Image
          source={{ uri: item.thumbnail || item.images?.[0] || 'https://images.unsplash.com/photo-1546410531-b4c6e9a6e118?auto=format&fit=crop&q=80&w=250' }}
          className="w-24 h-24 rounded-xl bg-slate-700"
          contentFit="cover"
        />
        <View className="flex-1 ml-4 justify-between">
          <View>
            <Text className="text-white font-bold text-lg" numberOfLines={1}>{item.title || item.name || 'Course Title'}</Text>
            <Text className="text-slate-400 text-sm mt-1" numberOfLines={2}>{item.description || 'Learn completely new skills with this course.'}</Text>
          </View>
          <View className="flex-row justify-between items-center mt-2">
            <Text className="text-blue-400 text-xs font-semibold">{instructor.name?.first || 'John'} {instructor.name?.last || 'Doe'}</Text>
            <TouchableOpacity onPress={() => toggleBookmark(item.id?.toString())} className="p-1">
              <IconSymbol name={!isBookmarked ? "bookmark.fill" : "bookmark"} size={20} color={isBookmarked ? "#3b82f6" : "#475569"} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [bookmarks, instructors, toggleBookmark, router]);

  const keyExtractor = useCallback((item: any, index: number) => item.id?.toString() || index.toString(), []);

  return (
    <View className="flex-1 bg-slate-900 pt-12 px-4">
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-3xl font-extrabold text-white">Discover</Text>
      </View>

      {isOffline && (
        <View className="bg-orange-500/20 p-3 rounded-xl mb-4 flex-row items-center border border-orange-500/30">
          <IconSymbol name="wifi.slash" size={20} color="#fb923c" />
          <Text className="text-orange-400 flex-1 ml-3 font-semibold">Offline mode activated. Displaying cached data.</Text>
        </View>
      )}

      <TextInput
        className="bg-slate-800 text-white p-4 rounded-xl mb-6 border border-slate-700 focus:border-blue-500"
        placeholder="Search courses..."
        placeholderTextColor="#64748b"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      ) : (
        <LegendList
          data={courses}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          estimatedItemSize={140}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchData(true)}
              tintColor="#3b82f6"
            />
          }
          ListEmptyComponent={
            <View className="mt-10 items-center bg-slate-800 p-8 rounded-2xl border border-slate-700">
              <IconSymbol name="book.closed" size={40} color="#475569" />
              <Text className="text-slate-300 mt-4 font-semibold text-lg">No courses found</Text>
              <Text className="text-slate-500 text-center mt-2">Try adjusting your search criteria</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
