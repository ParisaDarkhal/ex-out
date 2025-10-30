import React, { useState } from 'react';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

export default function UploadPanel({
  onJobCreated,
}: {
  onJobCreated: (id: string) => void;
}) {
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  const onFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files));
  };

  const startJob = async () => {
    if (!referenceFile || files.length === 0) {
      alert('Please add a reference photo and at least one target photo.');
      return;
    }
    setLoading(true);
    try {
      // 1) request signed upload urls
      const jobId = uuidv4();
      const body = {
        jobId,
        referenceName: `ref-${jobId}.jpg`,
        files: files.map((f, i) => ({
          name: `img-${jobId}-${i}.jpg`,
          size: f.size,
        })),
      };
      const uploadRes = await axios.post('/api/upload', body);
      const { referenceUploadUrl, files: uploadUrls } = uploadRes.data;

      // 2) put files to the signed urls
      await fetch(referenceUploadUrl, { method: 'PUT', body: referenceFile });
      for (let i = 0; i < uploadUrls.length; i++) {
        await fetch(uploadUrls[i].uploadUrl, { method: 'PUT', body: files[i] });
      }

      // 3) start processing
      await axios.post('/api/process', {
        jobId,
        referencePath: uploadRes.data.referencePath,
        images: uploadRes.data.paths,
      });

      onJobCreated(jobId);
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow-sm">
      <label className="block mb-2 font-medium">Reference face</label>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setReferenceFile(e.target.files?.[0] ?? null)}
      />

      <label className="block mt-4 mb-2 font-medium">
        Target photos (multiple)
      </label>
      <input type="file" accept="image/*" multiple onChange={onFilesChange} />

      <div className="mt-4">
        <button
          disabled={loading}
          onClick={startJob}
          className="px-4 py-2 bg-blue-600 text-white rounded"
        >
          {loading ? 'Processing...' : 'Start Cleaning'}
        </button>
      </div>
    </div>
  );
}
