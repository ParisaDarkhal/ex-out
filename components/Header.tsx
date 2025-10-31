import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
        Ex-Out
      </h1>
      <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-500 dark:text-gray-400">
        Automatically remove a specific person from your photos. Just upload a
        reference face, your photos, and let our AI do the rest.
      </p>
      <div className="mt-3 text-xs text-gray-400 dark:text-gray-500">
        Note: For your privacy, all uploaded images are processed and then
        discarded. We do not store your photos.
      </div>
    </header>
  );
};
