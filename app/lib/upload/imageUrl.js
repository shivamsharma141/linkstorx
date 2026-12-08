/* Cloudinary image ko chhota + modern format (webp/avif) mein mangwata hai.
   Baaki URLs jaise hain waise hi rehte hain. */
export function optimizeImg(url, width = 600) {
  if (typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d)/.test(url)) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}
