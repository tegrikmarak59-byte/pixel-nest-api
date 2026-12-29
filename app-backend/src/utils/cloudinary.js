import { v2 as cloudinary } from "cloudinary";
import fs from 'fs'

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure_distribution: 'mydomain.com',
    upload_prefix: 'https://api-eu.cloudinary.com'
});

const uploadCloudinary = async(filePath) => {
    if(!filePath) return null;
    try {
        const response = await cloudinary.uploader.upload(filePath, {
            resource_type: 'auto'
        });
        await fs.promises.unlink(filePath);
        return response;
    } catch(error) {
        if (fs.existsSync(filePath)) {
            await fs.promises.unlink(filePath);//remove the locally saved temporary file as the operation got failed
        }
        return null;
    }
}

const deleteCloudinary = async(imageUrl) => {
    if(!imageUrl) return null;

    const urlParts = imageUrl.split("/"); 
    const publicId = urlParts[urlParts.length-1].split(".")[0];

    try {
        return await cloudinary.uploader.destroy(publicId);
    } catch(error) {
        return null
    }
}


export { uploadCloudinary, deleteCloudinary };