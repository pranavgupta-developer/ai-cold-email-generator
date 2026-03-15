import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axios.js';
import toast from 'react-hot-toast';

export function useDeleteEmail() {
  const queryClient = useQueryClient();

  const { mutateAsync: deleteEmail, isPending: isDeleting } = useMutation({
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete(`/emails/${id}`);
      return data;
    },
    onSuccess: () => {
      // Remove from UI immediately by invalidating
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      toast.success('Email deleted permanently');
    },
    onError: (err) => {
      console.error('Delete email err:', err);
      const msg = err.response?.data?.message || 'Failed to delete email';
      toast.error(msg);
    },
  });

  return { deleteEmail, isDeleting };
}
