import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { ImageGrid } from './components/ImageGrid';
import { ResultGrid } from './components/ResultGrid';
import { Loader } from './components/Loader';
import type { ImageFile, EditedImage } from './types';
import { fileToGenerativePart } from './utils/fileUtils';
import { removePersonFromImage } from './services/geminiService';

type AppStep = 'upload' | 'processing' | 'results' | 'error';

export default function App() {
  const [referenceFace, setReferenceFace] = useState<ImageFile | null>(null);
  const [photosToEdit, setPhotosToEdit] = useState<ImageFile[]>([]);
  const [editedPhotos, setEditedPhotos] = useState<EditedImage[]>([]);
  const [step, setStep] = useState<AppStep>('upload');
  const [error, setError] = useState<string | null>(null);

  const handleReferenceUpload = (file: File) => {
    setReferenceFace({
      id: `ref-${Date.now()}`,
      file,
      dataUrl: URL.createObjectURL(file),
    });
  };

  const handlePhotosUpload = (files: FileList) => {
    const newFiles = Array.from(files).map((file, index) => ({
      id: `photo-${Date.now()}-${index}`,
      file,
      dataUrl: URL.createObjectURL(file),
    }));
    setPhotosToEdit((prev) => [...prev, ...newFiles]);
  };

  const removePhotoToEdit = (id: string) => {
    setPhotosToEdit((prev) => prev.filter((p) => p.id !== id));
  };

  const handleProcessImages = useCallback(async () => {
    if (!referenceFace || photosToEdit.length === 0) {
      setError(
        'Please provide a reference face and at least one photo to edit.'
      );
      return;
    }
    setStep('processing');
    setError(null);

    try {
      const referencePart = await fileToGenerativePart(referenceFace.file);
      const results = await Promise.all(
        photosToEdit.map(async (photo) => {
          const photoPart = await fileToGenerativePart(photo.file);
          const editedBase64 = await removePersonFromImage(
            referencePart,
            photoPart
          );
          return {
            originalUrl: photo.dataUrl,
            editedUrl: editedBase64,
            fileName: `unpaired_${photo.file.name}`,
          };
        })
      );
      setEditedPhotos(results);
      setStep('results');
    } catch (err) {
      console.error('Error processing images:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'An unknown error occurred during processing.'
      );
      setStep('error');
    }
  }, [referenceFace, photosToEdit]);

  const handleReset = () => {
    setReferenceFace(null);
    setPhotosToEdit([]);
    setEditedPhotos([]);
    setError(null);
    setStep('upload');
  };

  const canProcess = referenceFace !== null && photosToEdit.length > 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <Header />

        {step === 'upload' && (
          <div className="space-y-8 mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  1. Upload Reference Face
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Select a clear, front-facing photo of the person to remove.
                </p>
                <FileUpload
                  onFileUpload={handleReferenceUpload}
                  isReference={true}
                />
              </div>
              <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  2. Upload Photos to Edit
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Select one or more photos containing the person you want to
                  remove.
                </p>
                <FileUpload
                  onFilesUpload={handlePhotosUpload}
                  isReference={false}
                />
              </div>
            </div>

            {(referenceFace || photosToEdit.length > 0) && (
              <ImageGrid
                referenceFace={referenceFace}
                photosToEdit={photosToEdit}
                onRemovePhoto={removePhotoToEdit}
              />
            )}

            <div className="flex justify-center pt-4">
              <button
                onClick={handleProcessImages}
                disabled={!canProcess}
                className="px-8 py-4 bg-indigo-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:dark:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
              >
                Run UnPairing
              </button>
            </div>
            {error && <p className="text-center text-red-500 mt-4">{error}</p>}
          </div>
        )}

        {step === 'processing' && (
          <div className="text-center py-20">
            <Loader />
            <h2 className="text-2xl font-semibold mt-6 text-gray-900 dark:text-white">
              Unpairing in progress...
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              This may take a moment. Our AI is hard at work.
            </p>
          </div>
        )}

        {(step === 'results' || step === 'error') && (
          <div className="mt-8">
            {step === 'error' && (
              <div
                className="bg-red-100 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-lg mb-6"
                role="alert"
              >
                <p className="font-bold">An Error Occurred</p>
                <p>{error}</p>
              </div>
            )}
            {editedPhotos.length > 0 && (
              <ResultGrid editedPhotos={editedPhotos} />
            )}
            <div className="flex justify-center mt-8">
              <button
                onClick={handleReset}
                className="px-8 py-4 bg-indigo-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-indigo-700 transition-colors"
              >
                Start Over
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
