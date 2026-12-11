// lib/image-crop.ts
/** Recorte de fotos no navegador (usado com o react-easy-crop). */

export type PixelCrop = { x: number; y: number; width: number; height: number };

const MAX_SIDE = 1600;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    // Precisa de CORS para poder gerar a nova imagem (o Storage público permite).
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Não foi possível abrir a foto."));
    const separator = url.includes("?") ? "&" : "?";
    image.src = `${url}${separator}recorte=${Date.now()}`;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Gera a imagem recortada (WebP; JPEG/PNG se o navegador não gerar WebP). */
export async function cropImage(url: string, crop: PixelCrop, keepTransparency: boolean): Promise<Blob> {
  const image = await loadImage(url);
  const scale = Math.min(1, MAX_SIDE / Math.max(crop.width, crop.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(crop.width * scale));
  canvas.height = Math.max(1, Math.round(crop.height * scale));

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Seu navegador não permite recortar fotos.");
  context.imageSmoothingQuality = "high";
  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);

  let blob = await canvasToBlob(canvas, "image/webp", 0.85);
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, keepTransparency ? "image/png" : "image/jpeg", 0.85);
  }
  if (!blob) throw new Error("Não foi possível gerar a foto recortada.");
  return blob;
}
