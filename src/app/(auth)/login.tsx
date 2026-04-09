import { AuthApi } from '@/features/auth/api/authApi';
import { useAuthStore } from '@/store/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(5, 'Password must be at least 5 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const setAuth = useAuthStore((state) => state.setAuth);
  const router = useRouter();

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    }
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    setApiError('');
    try {
      const res = await AuthApi.login(data.username, data.password);
      const { user, accessToken } = res.data;
      await setAuth(user, accessToken);
      router.replace('/(tabs)');
    } catch (err: any) {
      setApiError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 justify-center px-6 bg-slate-900 border-2 border-slate-900">
      <View className="mb-10 items-center">
        <Text className="text-4xl font-bold text-white mb-2">Learnify</Text>
        <Text className="text-slate-400">Log in to continue your journey</Text>
      </View>

      <View className="bg-slate-800 p-6 rounded-3xl shadow-lg border border-slate-700">
        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                className="bg-slate-900 text-white p-4 rounded-xl border border-slate-700 focus:border-blue-500 focus:bg-slate-800"
                placeholder="Username"
                placeholderTextColor="#64748b"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                autoCapitalize="none"
              />
              {errors.username && <Text className="text-red-400 text-xs mt-1 mb-2 ml-1">{errors.username.message}</Text>}
              {!errors.username && <View className="mb-4" />}
            </>
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                className="bg-slate-900 text-white p-4 rounded-xl border border-slate-700 focus:border-blue-500 focus:bg-slate-800"
                placeholder="Password"
                placeholderTextColor="#64748b"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                secureTextEntry
              />
              {errors.password && <Text className="text-red-400 text-xs mt-1 mb-2 ml-1">{errors.password.message}</Text>}
              {!errors.password && <View className="mb-6" />}
            </>
          )}
        />

        {apiError ? <Text className="text-red-400 mb-4">{apiError}</Text> : null}

        <TouchableOpacity
          className="bg-blue-600 p-4 rounded-xl items-center shadow-lg shadow-blue-500/30 active:scale-95 transition-transform"
          onPress={handleSubmit(onSubmit)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">Log In</Text>
          )}
        </TouchableOpacity>
      </View>

      <View className="mt-8 items-center flex-row justify-center">
        <Text className="text-slate-400">Don't have an account? </Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
          <Text className="text-blue-400 font-bold text-base">Sign up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
