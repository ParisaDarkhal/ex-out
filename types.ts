
export interface ImageFile {
  id: string;
  file: File;
  dataUrl: string;
}

export interface EditedImage {
  originalUrl: string;
  editedUrl: string;
  fileName: string;
}
