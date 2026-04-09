import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuthStore } from '@/store/auth';
import { useBookmarkStore } from '@/store/course';
import Entypo from '@expo/vector-icons/Entypo';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const { bookmarks } = useBookmarkStore();
  const [avatarUri, setAvatarUri] = useState(user?.avatar?.url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250');

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
console.log("-----reult",result)
    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() }
    ]);
  };

  return (
    <ScrollView className="flex-1 bg-slate-900 pt-12 px-6">
      <Text className="text-3xl font-extrabold text-white mb-8">Profile</Text>

      <View className="items-center mb-8">
        <Text className="text-2xl font-bold text-white">{user?.username || 'Student'}</Text>
        <Text className="text-slate-400 mt-1">{user?.email || 'student@learnify.com'}</Text>
      </View>

      <View className="flex-row justify-between mb-10">
        <View className="flex-1 bg-slate-800 p-5 rounded-3xl mr-3 items-center border border-slate-700 shadow-sm">
          <IconSymbol name="bookmark.fill" size={24} color="#3b82f6" />
          <Text className="text-3xl font-black text-white mt-2">{bookmarks.length}</Text>
          <Text className="text-slate-400 mt-1 font-medium">Bookmarked</Text>
        </View>
        <View className="flex-1 bg-slate-800 p-5 rounded-3xl ml-3 items-center border border-slate-700 shadow-sm">
          <Entypo name="graduation-cap" size={24} color="#10b981" />
          <Text className="text-3xl font-black text-white mt-2">5</Text>
          <Text className="text-slate-400 mt-1 font-medium">Enrolled</Text>
        </View>
      </View>

      <TouchableOpacity
        className="bg-red-500/10 p-5 rounded-2xl flex-row items-center justify-between mb-12 border border-red-500/20 active:scale-[0.98] transition-transform"
        onPress={handleLogout}
      >
        <View className="flex-row items-center">
          <View className="bg-red-500/20 p-2 rounded-xl mr-3">
          </View>
          <Text className="font-bold text-red-400 text-lg">Log Out</Text>
        </View>
        <IconSymbol name="chevron.right" size={20} color="#f87171" />
      </TouchableOpacity>
    </ScrollView>
  );
}
