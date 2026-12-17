/**
 * Origin of the Sapion Magister platform, which serves the public catalog API.
 * Relative imports only: next.config.ts reads it too, to allow its images.
 */
export const magisterApiUrl = new URL(process.env.MAGISTER_API_URL || "https://appmagister.com.br");
