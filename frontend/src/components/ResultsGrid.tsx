import React, { useEffect, useState } from 'react';
import axios from 'axios';
import BeforeAfter from './BeforeAfter';

export default function ResultsGrid({
  jobId,
  onReset,
}: {
  jobId: string;
  onReset: () => void;
}) {
  const [status, setStatus] = useState('pending');
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    const fetchStatus = async () => {
      try {
        const res = await axios.get(`/api/results?jobId=${jobId}`);
        if (!mounted) return;
        setStatus(res.data.status);
        setItems(res.data.results || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStatus();
    const id = setInterval(fetchStatus, 2000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [jobId]);

  return (
    <div>
      <div className="mb-4">
        <button onClick={onReset} className="px-3 py-1 border rounded">
          New Job
        </button>
      </div>
      <h2 className="text-xl mb-2">Status: {status}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((it, i) => (
          <div key={i} className="bg-white p-4 rounded shadow-sm">
            <BeforeAfter before={it.originalUrl} after={it.resultUrl} />
            <div className="mt-2 text-xs text-slate-500">
              Confidence: {it.confidence?.toFixed(2)}
            </div>
            <a
              className="mt-2 inline-block text-sm text-blue-600"
              href={it.resultUrl}
              target="_blank"
            >
              Download
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
