import sharp from "sharp";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageUploadMeta(mimeType: string, byteLength: number) {
  if (!ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())) {
    throw new Error(
      "Formato de imagem não suportado. Utilize JPG, PNG, WebP ou AVIF."
    );
  }
  if (byteLength <= 0 || byteLength > MAX_FILE_SIZE_BYTES) {
    throw new Error("A imagem deve ter no máximo 10 MB.");
  }
}

/**
 * Strips all EXIF/GPS/camera metadata, auto-orients pixels, constrains extreme
 * dimensions while keeping luxury crispness (max 2200px wide), and encodes as WebP.
 */
export async function sanitizeAndOptimizeImage(
  inputBuffer: Buffer
): Promise<{ buffer: Buffer; contentType: string; extension: string }> {
  const outputBuffer = await sharp(inputBuffer)
    .rotate() // aplica orientação EXIF nos pixels antes de remover os metadados
    .resize({
      width: 2200,
      height: 2200,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 86, effort: 4 })
    .toBuffer();

  return {
    buffer: outputBuffer,
    contentType: "image/webp",
    extension: "webp",
  };
}
