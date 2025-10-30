// libs/gcpAuth.ts
import { GoogleAuth } from 'google-auth-library';

export async function getAccessToken() {
  const auth = new GoogleAuth({
    credentials: JSON.parse(process.env.GCP_SA_KEY as string),
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
  });
  const client = await auth.getClient();
  const token = await client.getAccessToken();
  if (!token || !token.token) throw new Error('Failed to get access token');
  return token.token;
}
