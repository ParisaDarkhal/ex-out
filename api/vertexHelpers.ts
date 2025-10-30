// api/vertexHelpers.ts
import axios from 'axios'
import { getAccessToken } from './libs/gcpAuth'

const PROJECT = process.env.VERTEX_PROJECT_ID
const LOCATION = process.env.VERTEX_REGION || 'us-central1'
// Example Gemini model name — update to actual model in your project/console
const GEMINI_MODEL = 'models/gemini-1.5-pro' // replace with exact model id from Vertex if needed

export async function callGeminiMatch(referenceImageUrl: string, candidateImageUrl: string) {
  const token = await getAccessToken()

  // Build a multimodal prompt instructing Gemini to compare images and return strict JSON
  const prompt = `
You will be given two images: "reference" (a single-person headshot) and "candidate" (a photo which may contain that person).
Return ONLY a single valid JSON object with fields:
{
  "matched": true|false,
  "confidence": 0.00-1.00,
  "bbox": [x1,y1,x2,y2]  // normalized coordinates 0..1 OR pixel coordinates (state which) 
}
Do not add any other text.
`
  // Vertex "generate" / multimodal call shape; this uses the Model Inference REST API:
  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/gemini-1.5-pro:predict`
  // NOTE: above path may differ if Vertex exposes other endpoints or model names; check your console.
  // We'll send the images as part of input in the request body per the image-understanding examples.

  const reqBody = {
    instances: [
      {
        input: {
          // The "content" parts will vary depending on endpoint; below is a robust approach:
          text: prompt,
          attachments: [
            { mime_type: 'image/jpeg', uri: referenceImageUrl, role: 'reference' },
            { mime_type: 'image/jpeg', uri: candidateImageUrl, role: 'candidate' }
          ]
        }
      }
    ],
    parameters: { temperature: 0, maxOutputTokens: 512 }
  }

  const resp = await axios.post(url, reqBody, {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    timeout: 60000
  })

  // Parse response — Vertex format varies by model; check resp.data
  // Expect resp.data.predictions[0].content (or similar). Safely locate JSON.
  const body = resp.data
  // Example parsing (adjust based on returned shape)
  const rawText = JSON.stringify(body) // fallback
  // Try to find JSON object inside response
  let jsonResult: any = null
  try {
    // common shape: body.predictions[0].content or body.predictions[0].output or body[0].candidates
    if (body.predictions && Array.isArray(body.predictions) && body.predictions[0]) {
      const p = body.predictions[0]
      // p may contain a 'content' or 'output' or 'text' field
      const text = p.content?.[0]?.text || p.text || p.output?.[0]?.content || JSON.stringify(p)
      const maybe = typeof text === 'string' ? text : JSON.stringify(text)
      // extract JSON substring
      const m = maybe.match(/(\{[\s\S]*\})/)
      if (m) jsonResult = JSON.parse(m[1])
    }
  } catch (err) {
    console.warn('parse error', err)
  }

  // On failure, return fallback
  if (!jsonResult) {
    // As a fallback, assume not matched
    return { matched: false, confidence: 0, bbox: [0,0,0,0] }
  }
  // normalize bbox if needed and return
  return { matched: !!jsonResult.matched, confidence: Number(jsonResult.confidence || 0), bbox: jsonResult.bbox }
}

// api/vertexHelpers.ts (continued)
export async function callImagenInpaint(imageGcsUri: string, maskGcsUri: string, promptText = 'Remove the person in the masked area and fill the background realistically.') {
  const token = await getAccessToken()
  const url = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT}/locations/${LOCATION}/publishers/google/models/imagen-3.0-capability-002:predict`
  // Example request body for Imagen edit/inpaint; actual schema may vary — check Imagen edit docs.
  const reqBody = {
    instances: [
      {
        input: {
          // Provide the original image and mask as URIs
          image: { gcs_uri: imageGcsUri },
          mask: { gcs_uri: maskGcsUri },
          prompt: promptText
        }
      }
    ],
    parameters: {
      // model-specific parameters: steps, guidance_scale, seed, etc.
      guidance_scale: 7.5,
      num_inference_steps: 30
    }
  }

  const resp = await axios.post(url, reqBody, { headers: { Authorization: `Bearer ${token}` }, timeout: 120000 })
  // The response will contain generated image(s). Save them to your Supabase/GCS and return their URLs.
  // Example: resp.data.predictions[0].image.gcs_uri or base64.
  const body = resp.data
  // Attempt to extract resulting image
  // Many samples return base64 image content in predictions[*].output or predictions[*].image
  const images = []
  if (body.predictions && body.predictions.length) {
    for (const p of body.predictions) {
      if (p.output && p.output[0] && p.output[0].image_b64) {
        images.push(p.output[0].image_b64)
      } else if (p.image && p.image.gcs_uri) {
        images.push(p.image.gcs_uri)
      }
    }
  }
  return { images } // post-process: upload base64 to storage and return public/download URL(s)
}
