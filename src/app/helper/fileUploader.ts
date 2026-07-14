import multer from 'multer';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import config from '../../config';

const upload = multer({ storage: multer.memoryStorage() })

const uploadToCloudinary = async (
    file: Express.Multer.File
) => {
    cloudinary.config({
        cloud_name: config.cloudinary.cloud_name,
        api_key: config.cloudinary.api_key,
        api_secret: config.cloudinary.api_secret
    });

    const uploadResult = await new Promise<UploadApiResponse>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            { public_id: file.originalname },
            (error, result) => {
                if (error) {
                    return reject(error);
                }
                resolve(result as UploadApiResponse);
            }
        );
        uploadStream.end(file.buffer);
    });

    return uploadResult;
}

export const fileUploader = {
    upload,
    uploadToCloudinary
}