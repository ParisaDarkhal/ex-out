
import React from 'react';
import type { ImageFile } from '../types';

interface ImageGridProps {
  referenceFace: ImageFile | null;
  photosToEdit: ImageFile[];
  onRemovePhoto: (id: string) => void;
}

const CloseIcon = () => (
  <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
  </svg>
);


const ImageThumbnail: React.FC<{ image: ImageFile; onRemove?: (id: string) => void; isReference?: boolean }> = ({ image, onRemove, isReference = false }) => (
    <div className="relative group aspect-square">
        <img src={image.dataUrl} alt={image.file.name} className="w-full h-full object-cover rounded-lg shadow-md" />
        {!isReference && onRemove && (
            <button
                onClick={() => onRemove(image.id)}
                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove photo"
            >
                <CloseIcon />
            </button>
        )}
    </div>
);


export const ImageGrid: React.FC<ImageGridProps> = ({ referenceFace, photosToEdit, onRemovePhoto }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Reference Face</h3>
          {referenceFace ? (
             <div className="w-32 h-32">
                <ImageThumbnail image={referenceFace} isReference={true}/>
             </div>
          ) : (
            <div className="w-32 h-32 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-400">
                <p className="text-sm">Not uploaded</p>
            </div>
          )}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Photos to Edit ({photosToEdit.length})</h3>
          {photosToEdit.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {photosToEdit.map((photo) => (
                <ImageThumbnail key={photo.id} image={photo} onRemove={onRemovePhoto} />
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-400 h-32">
                <p className="text-sm">No photos uploaded</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
