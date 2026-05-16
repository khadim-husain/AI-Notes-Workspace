import { v2 as cloudinary } from 'cloudinary';
import { env } from './env';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

export const uploadToCloudinary = async (
  filePath: string,
  folder: string,
  resourceType: 'image' | 'raw' | 'auto' = 'image',
): Promise<{ url: string; publicId: string }> => {
  const result = await cloudinary.uploader.upload(filePath, {
    folder: `${env.CLOUDINARY_FOLDER}/${folder}`,
    resource_type: resourceType,
    quality: 'auto',
    fetch_format: 'auto',
  });

  return { url: result.secure_url, publicId: result.public_id };
};

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  await cloudinary.uploader.destroy(publicId);
};
