import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Upload a file to Firebase Storage
 * @param {File} file - The file to upload
 * @param {string} path - The storage path (e.g., 'books/covers/', 'books/pdfs/', 'profiles/')
 * @param {function} onProgress - Optional progress callback (receives percentage 0-100)
 * @returns {Promise<string>} - The download URL of the uploaded file
 */
export const uploadFileToStorage = (file, path, onProgress) => {
    return new Promise((resolve, reject) => {
        const fileName = `${Date.now()}_${file.name}`;
        const storageRef = ref(storage, `${path}${fileName}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        uploadTask.on(
            'state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                if (onProgress) onProgress(Math.round(progress));
            },
            (error) => {
                reject(error);
            },
            async () => {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                resolve(downloadURL);
            }
        );
    });
};

/**
 * Upload a book cover image to Firebase Storage
 * @param {File} file
 * @param {function} onProgress
 * @returns {Promise<string>}
 */
export const uploadBookCover = (file, onProgress) => {
    return uploadFileToStorage(file, 'books/covers/', onProgress);
};

/**
 * Upload a book PDF to Firebase Storage
 * @param {File} file
 * @param {function} onProgress
 * @returns {Promise<string>}
 */
export const uploadBookPDF = (file, onProgress) => {
    return uploadFileToStorage(file, 'books/pdfs/', onProgress);
};

/**
 * Upload a profile picture to Firebase Storage
 * @param {File} file
 * @param {function} onProgress
 * @returns {Promise<string>}
 */
export const uploadProfilePic = (file, onProgress) => {
    return uploadFileToStorage(file, 'profiles/', onProgress);
};
