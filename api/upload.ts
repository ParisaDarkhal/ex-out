/* # serverless endpoint: returns signed upload URLs */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'


const SUPABASE_URL = process.env.SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY!
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
const BUCKET = 'unpair-temp'


export default async function handler(req: VercelRequest, res: VercelResponse) {
if (req.method !== 'POST') return res.status(405).send('Method Not Allowed')
try {
const { jobId, referenceName, files } = req.body
if (!jobId || !referenceName || !Array.isArray(files)) return res.status(400).json({ error: 'invalid' })


// ensure bucket exists (idempotent)
await supabaseAdmin.storage.createBucket(BUCKET, { public: false }).catch(() => {})


// create signed URL for reference
const { signedURL: referenceUploadUrl } = await cre