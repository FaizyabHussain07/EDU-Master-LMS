import { useState } from 'react';
import { cloudinaryService } from '../services/cloudinary.service';

/**
 * @purpose Cloudinary upload hook with state management
 * @author EduMaster Architect
 */
export const useCloudinaryUpload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File, folder: string) => {
    setIsUploading(true);
    setProgress(0);
    setError(null);

    try {
      // Note: Standard fetch doesn't give progress easily without XHR
      // For simplicity in this MVP, we'll just set to 100 on success
      const result = await cloudinaryService.uploadToCloudinary(file, folder);
      setProgress(100);
      return result;
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  return { upload, isUploading, progress, error };
};
