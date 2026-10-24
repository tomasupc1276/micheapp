/**
 * Reduce una foto (de la galería o la cámara) a un máximo de 600 px y la convierte
 * a JPEG. Así queda liviana (unos 40-100 KB) y se puede guardar en MongoDB.
 * Solo se usa en el navegador.
 */
export function reducirImagen(archivo: File, maxLado = 600, calidad = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!archivo.type.startsWith("image/")) {
      reject(new Error("El archivo no es una imagen"));
      return;
    }

    const url = URL.createObjectURL(archivo);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
      const ancho = Math.round(img.width * escala);
      const alto = Math.round(img.height * escala);

      const canvas = document.createElement("canvas");
      canvas.width = ancho;
      canvas.height = alto;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("No se pudo procesar la imagen"));
        return;
      }
      ctx.fillStyle = "#ffffff"; // fondo para PNG con transparencia
      ctx.fillRect(0, 0, ancho, alto);
      ctx.drawImage(img, 0, 0, ancho, alto);
      resolve(canvas.toDataURL("image/jpeg", calidad));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen"));
    };

    img.src = url;
  });
}
