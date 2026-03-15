import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axios.js';
import { useAuthStore } from '../store/useAuthStore.js';
import toast from 'react-hot-toast';

export function useUser() {
  const queryClient = useQueryClient();
  const updateUserStore = useAuthStore((state) => state.updateUser);

  // 1. Fetch current user data
  const { data: user, isLoading } = useQuery({
    queryKey: ['user', 'me'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/users/me');
      return data.user;
    },
  });

  // 2. Update Profile (Name/Email)
  const updateProfile = useMutation({
    mutationFn: async (profileData) => {
      const { data } = await axiosInstance.put('/users/me', profileData);
      return data.user;
    },
    onSuccess: (updatedUser) => {
      updateUserStore(updatedUser);
      queryClient.setQueryData(['user', 'me'], updatedUser);
      toast.success('Profile updated successfully');
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'Failed to update profile';
      toast.error(message);
    },
  });

  // 3. Update Preferences (Tone/Goal)
  const updatePreferences = useMutation({
    mutationFn: async (preferences) => {
      const { data } = await axiosInstance.patch('/users/me/preferences', preferences);
      return data.user;
    },
    onSuccess: (updatedUser) => {
      updateUserStore(updatedUser);
      queryClient.setQueryData(['user', 'me'], updatedUser);
      toast.success('Preferences saved');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to save preferences');
    },
  });

  // 4. Change Password
  const changePassword = useMutation({
    mutationFn: async (passwordData) => {
      const { data } = await axiosInstance.patch('/users/me/password', passwordData);
      return data;
    },
    onSuccess: () => {
      toast.success('Password changed. Please log in again.');
      // logout or let the user stay logged in if rotation didn't invalidate current session?
      // controller invalidates ALL. So we should logout.
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to change password');
    },
  });

  // 5. Delete Account
  const deleteAccount = useMutation({
    mutationFn: async () => {
      const { data } = await axiosInstance.delete('/users/me');
      return data;
    },
    onSuccess: () => {
      toast.success('Account deleted successfully');
      // Auth store handles redirect on 401/403 or we can manually clear
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete account');
    },
  });

  // 6. Fetch Usage Stats
  const { data: usageStats, isLoading: isLoadingUsage } = useQuery({
    queryKey: ['user', 'usage'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/users/usage');
      return data.data;
    },
  });

  return {
    user,
    usageStats,
    isLoading,
    isLoadingUsage,
    updateProfile,
    updatePreferences,
    changePassword,
    deleteAccount,
  };
}
