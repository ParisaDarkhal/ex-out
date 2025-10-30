import React, { useState } from 'react'
import UploadPanel from './components/UploadPanel'
import ResultsGrid from './components/ResultsGrid'
import { createClient } from '@supabase/supabase-js'


const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string
export const frontendSupabase = createClient(supabaseUrl, supabaseAnonKey)


export default function App() {
const [jobId, setJobId] = useState<string | null>(null)


return (
<div className="min-h-screen bg-slate-50 p-6">
<div className="max-w-4xl mx-auto">
<header className="mb-6">
<h1 className="text-3xl font-bold">Unpair — Remove a Person from Photos</h1>
<p className="text-sm text-slate-600">Upload a reference face and multiple photos. The app will detect and remove that person.</p>
</header>


{!jobId ? (
<UploadPanel onJobCreated={setJobId} />
) : (
<ResultsGrid jobId={jobId} onReset={() => setJobId(null)} />
)}
</div>
</div>
)
}