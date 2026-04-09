import { IconSymbol } from '@/components/ui/icon-symbol';
import { CourseApi } from '@/features/courses/api/courseApi';
import { useBookmarkStore } from '@/store/course';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function CourseDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { bookmarks, addBookmark, removeBookmark } = useBookmarkStore();
  const isBookmarked = bookmarks.includes(id as string);

  useEffect(() => {
    const loadCourse = async () => {
      try {
        const res = await CourseApi.getCourses(1, 100);
        const data = res?.data?.data || res?.data || [];
        const found = data.find((c: any) => c.id.toString() === id) || {
          id,
          title: 'Advanced React Native Masterclass',
          description: 'Learn how to build production-ready mobile applications with Expo, Expo Router, and NativeWind. Comprehensive details about the course. Learn all the modern techniques and tools to become a master in this field.',
          thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600',
          price: 99.99,
          rating: 4.8,
          students: 1540
        };
        setCourse(found);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadCourse();
  }, [id]);

  const toggleBookmark = () => {
    if (isBookmarked) {
      removeBookmark(id as string);
    } else {
      addBookmark(id as string);
    }
  };

  const handleEnroll = () => {
    router.push({
      pathname: '/webview',
      params: {
        courseData: JSON.stringify(course)
      }
    });
  };

  if (loading) {
    return (
      <View className="flex-1 bg-slate-900 justify-center items-center">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (!course) {
    return (
      <View className="flex-1 bg-slate-900 justify-center items-center">
        <Text className="text-white text-lg">Course not found</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-900 pb-10">
      <ScrollView className="flex-1 w-full" bounces={false} showsVerticalScrollIndicator={false}>
        <View className="relative h-80 w-full">
          <Image
            source={{ uri: course.thumbnail || course.images?.[0] }}
            className="w-full h-full"
            contentFit="cover"
          />
          <View className="absolute inset-0 bg-black/30" />
          <TouchableOpacity
            className="absolute top-14 left-4 bg-black/50 p-3 rounded-full backdrop-blur-md"
            onPress={() => router.back()}
          >
            <IconSymbol name="chevron.left" size={22} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            className="absolute top-14 right-4 bg-black/50 p-3 rounded-full backdrop-blur-md"
            onPress={toggleBookmark}
          >
            <IconSymbol name={!isBookmarked ? "bookmark.fill" : "bookmark"} size={22} color={isBookmarked ? "#3b82f6" : "white"} />
          </TouchableOpacity>
        </View>

        <View className="p-6 -mt-8 bg-slate-900 rounded-t-3xl border-t border-slate-800">
          <View className="flex-row items-center mb-4">
             <View className="flex-row items-center bg-blue-500/20 px-3 py-1.5 rounded-full mr-3">
               <IconSymbol name="star" size={14} color="#3b82f6" />
               <Text className="text-blue-400 font-bold ml-1.5 text-sm">{course.rating || '4.8'}</Text>
             </View>
             <Text className="text-slate-400 font-medium text-sm">({course.students || '1.2k'} students enrolled)</Text>
          </View>

          <Text className="text-3xl font-extrabold text-white mb-4 leading-tight">{course.title || course.name}</Text>

          <Text className="text-xl font-bold text-white mt-4 mb-3">About this course</Text>
          <Text className="text-slate-400 text-base leading-7 mb-8">
            {course.description || 'Comprehensive details about the course. Learn all the modern techniques and tools to become a master in this field.'}
          </Text>

          <View className="bg-slate-800 p-5 rounded-2xl flex-row justify-between items-center mb-8 border border-slate-700">
            <View>
              <Text className="text-slate-400 font-medium mb-1">One-time payment</Text>
              <Text className="text-3xl font-black text-white">${course.price || 'Free'}</Text>
            </View>
            <IconSymbol name="creditcard.fill" size={32} color="#475569" />
          </View>
        </View>
      </ScrollView>

      <View className="p-5 pb-8 bg-slate-900 border-t border-slate-800 shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
        <TouchableOpacity
          className="bg-blue-600 py-4 rounded-2xl items-center shadow-lg shadow-blue-500/30 active:scale-[0.98] transition-transform"
          onPress={handleEnroll}
        >
          <Text className="text-white font-extrabold text-[17px]">Enroll & Start Learning</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
