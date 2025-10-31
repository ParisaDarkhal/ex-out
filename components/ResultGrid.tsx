
import React from 'react';
import type { EditedImage } from '../types';

interface ResultCardProps {
  result: EditedImage;
}

const DownloadIcon = () => (
    <svg className="w-4 h-4 mr-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 19">
      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15h.01M4 12H2a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-3M9.5 1v10.93m4-3.93-4 4-4-4"/>
    </svg>
);

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
      <div className="grid grid-cols-1 sm:grid-cols-2">
        <div className="p-2">
            <p className="text-center text-sm font-semibold mb-2 text-gray-600 dark:text-gray-300">Original</p>
            <img src={result.originalUrl} alt="Original" className="w-full h-auto object-contain rounded-lg aspect-square"/>
        </div>
        <div className="p-2 bg-gray-50 dark:bg-gray-800/50">
            <p className="text-center text-sm font-semibold mb-2 text-gray-600 dark:text-gray-300">Edited</p>
            <img src={result.editedUrl} alt="Edited" className="w-full h-auto object-contain rounded-lg aspect-square"/>
        </div>
      </div>
      <div className="p-4 bg-gray-50 dark:bg-gray-700/50">
        <a
          href={result.editedUrl}
          download={result.fileName}
          className="w-full flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <DownloadIcon />
          Download
        </a>
      </div>
    </div>
  );
};


interface ResultGridProps {
    editedPhotos: EditedImage[];
}

export const ResultGrid: React.FC<ResultGridProps> = ({ editedPhotos }) => {
    return (
        <div>
            <h2 className="text-3xl font-bold text-center mb-6 text-gray-900 dark:text-white">Your Unpaired Photos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {editedPhotos.map((result, index) => (
                <ResultCard key={index} result={result} />
            ))}
            </div>
        </div>
    )
}
