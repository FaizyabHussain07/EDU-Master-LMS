/**
 * @purpose Cloudinary upload utility service
 * @author EduMaster Architect
 */
export const cloudinaryService = {
  /**
   * Upload a file to Cloudinary using unsigned preset
   */
  async uploadToCloudinary(file: File, folder: string = 'lms/general') {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      throw new Error('Cloudinary configuration missing in environment variables');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', folder);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Cloudinary upload failed');
      }

      const data = await response.json();
      return {
        url: data.secure_url,
        publicId: data.public_id,
        format: data.format,
        bytes: data.bytes,
        duration: data.duration || null
      };
    } catch (error) {
      console.error('Cloudinary Service Upload Error:', error);
      throw error;
    }
  },

  /**
   * Get optimized URL with transformations
   */
  getOptimizedUrl(publicId: string, options: string = 'f_auto,q_auto') {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    return `https://res.cloudinary.com/${cloudName}/image/upload/${options}/${publicId}`;
  }
};
