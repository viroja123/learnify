import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthApi } from '@/features/auth/api/authApi';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const registerSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  
  const router = useRouter();

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    }
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);
    setApiError('');
    try {
      await AuthApi.register({ username: data.username, email: data.email, password: data.password });
      setSuccess('Registration successful! Please login.');
      setTimeout(() => {
        router.back();
      }, 2000);
    } catch (err: any) {
      setApiError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 justify-center px-6 bg-slate-900 border-2 border-slate-900">
      <View className="mb-10 items-center">
        <Text className="text-4xl font-bold text-white mb-2">Create Account</Text>
        <Text className="text-slate-400">Join Learnify today</Text>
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
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                className="bg-slate-900 text-white p-4 rounded-xl border border-slate-700 focus:border-blue-500 focus:bg-slate-800"
                placeholder="Email address"
                placeholderTextColor="#64748b"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {errors.email && <Text className="text-red-400 text-xs mt-1 mb-2 ml-1">{errors.email.message}</Text>}
              {!errors.email && <View className="mb-4" />}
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
        {success ? <Text className="text-green-400 mb-4">{success}</Text> : null}

        <TouchableOpacity 
          className="bg-blue-600 p-4 rounded-xl items-center shadow-lg shadow-blue-500/30 active:scale-95 transition-transform"
          onPress={handleSubmit(onSubmit)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">Sign Up</Text>
          )}
        </TouchableOpacity>
      </View>
      
      <View className="mt-8 items-center flex-row justify-center">
        <Text className="text-slate-400">Already have an account? </Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-blue-400 font-bold text-base">Log in</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
