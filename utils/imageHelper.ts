import { CORS_PROXY_URL } from '../constants';

interface EncodedImage {
    base64Data: string;
    mimeType: string;
}

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64String = reader.result.split(',')[1];
        if (base64String) {
          resolve(base64String);
        } else {
          reject(new Error("Blob is empty or could not be converted."));
        }
      } else {
        reject(new Error("Failed to read blob as a string."));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(blob);
  });
};


export const fetchAndEncodeImage = async (imageUrl: string): Promise<EncodedImage> => {
    try {
        const response = await fetch(`${CORS_PROXY_URL}${encodeURIComponent(imageUrl)}`);
        if (!response.ok) {
            throw new Error(`Failed to fetch image: ${response.statusText}`);
        }
        const blob = await response.blob();
        const base64Data = await blobToBase64(blob);
        return {
            base64Data,
            mimeType: blob.type || 'application/octet-stream', // Fallback MIME type
        };
    } catch (error) {
        console.error('Error fetching and encoding image:', error);
        throw error;
    }
};