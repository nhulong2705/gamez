// Resizes an image file client-side before upload. Unlike the original
// artifact (which resolved to a base64 data URL stored inline in the
// product record — see CLAUDE.md's note on why that had to change), this
// resolves to a Blob so the caller can upload it to Supabase Storage via
// lib/data/products.js#uploadProductImage.
export function resizeImageFile(file, maxDim = 480, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxDim) {
          height = Math.round(height * (maxDim / width));
          width = maxDim;
        } else if (height >= width && height > maxDim) {
          width = Math.round(width * (maxDim / height));
          height = maxDim;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
      };
      img.onerror = () => reject(new Error("Không đọc được ảnh"));
      img.src = evt.target.result;
    };
    reader.onerror = () => reject(new Error("Không đọc được file"));
    reader.readAsDataURL(file);
  });
}
