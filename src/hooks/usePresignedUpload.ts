import { useState } from 'react';
import { presignAndUpload } from '@/lib/apiClient';

interface UsePresignedUploadOptions {
  onSuccess?: (key: string) => void;
  onError?: (error: string) => void;
  onProgress?: (progress: number) => void;
}

export function usePresignedUpload(options: UsePresignedUploadOptions = {}) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = 0;
  const [error, setError] = useState<string | null>(null);

  const upload = async (
    file: File,
    presignPath: string,
    confirmPath: string,
    confirmBodyExtras: Record<string, any> = {}
  ) => {
    setIsUploading(true);
    setError(null);
    setProgress(0);

    try {
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const result = await presignAndUpload(
        file,
        presignPath,
        confirmPath,
        confirmBodyExtras
      );

      clearInterval(progressInterval);
      setProgress(100);

      if (result.success && result.key) {
        options.onSuccess?.(result.key);
        return { success: true, key: result.key };
      } else {
        const errorMsg = result.error || 'Upload failed';
        setError(errorMsg);
        options.onError?.(errorMsg);
        return { success: false, error: errorMsg };
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMsg);
      options.onError?.(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setIsUploading(false);
    }
  };

  const reset = () => {
    setError(null);
    setProgress(0);
  };

  return {
    upload,
    isUploading,
    progress,
    error,
    reset,
  };
}
