import { useState } from "react";
import { Package } from "lucide-react";
import { getSafeImageUrl } from "../utils/format";
function ProductImage({
  src,
  alt,
  className = "h-10 w-10 rounded-md",
  iconSize = "h-4 w-4"
}) {
  const [failed, setFailed] = useState(false);
  const safeSrc = getSafeImageUrl(src);
  if (!safeSrc || failed) {
    return <div
      className={`flex shrink-0 items-center justify-center border border-slate-200 bg-slate-100 text-slate-400 ${className}`}
      aria-label={alt}
    >
        <Package className={iconSize} />
      </div>;
  }
  return <img
    src={safeSrc}
    alt={alt}
    referrerPolicy="no-referrer"
    onError={() => setFailed(true)}
    className={`shrink-0 border border-slate-200 bg-slate-50 object-cover ${className}`}
  />;
}
export {
  ProductImage
};
