import { GoogleGenAI, Modality, Part } from '@google/genai';

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error('API_KEY environment variable not set');
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function removePersonFromImage(
  referenceFacePart: Part,
  photoToEditPart: Part
): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          photoToEditPart,
          referenceFacePart,
          {
            text: 'In the first image provided (the main photo), please find and completely remove the person whose face is shown in the second image (the reference face). Ensure the background is filled in realistically and seamlessly where the person was removed. The final image should look natural as if the person was never there. Make sure the remaining people look the same as the original photo and no body part is missing',
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];

    if (firstPart && firstPart.inlineData) {
      const { data, mimeType } = firstPart.inlineData;
      return `data:${mimeType};base64,${data}`;
    } else {
      throw new Error(
        'The API did not return an image. The response might have been blocked.'
      );
    }
  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw new Error(
      'Failed to process the image with the AI model. Please try again.'
    );
  }
}
