import Image from "next/image";
import type { StoreProduct } from "@/lib/catalog";
import { productImage } from "@/lib/catalog";
import styles from "./index.module.css";

export function ProductGallery({
  product,
  thumbIndex,
  onThumbChange,
}: {
  product: StoreProduct;
  thumbIndex: number;
  onThumbChange: (index: number) => void;
}) {
  const galleryImages = product.images.length > 0 ? product.images : [productImage(product)];
  const activeImage = galleryImages[thumbIndex] ?? galleryImages[0]!;

  return (
    <div className={styles.gallery}>
      <div className={styles.primary}>
        <Image src={activeImage} alt={product.name} fill sizes="(max-width: 1080px) 100vw, 36vw" priority />
      </div>
      <div className={styles.thumbs}>
        {galleryImages.slice(0, 5).map((src, idx) => (
          <button
            type="button"
            key={`${product.id}-${idx}`}
            className={`${styles.thumb} ${thumbIndex === idx ? styles.active : ""}`}
            onClick={() => onThumbChange(idx)}
            aria-label={`Show image ${idx + 1}`}
          >
            <Image src={src} alt="" fill sizes="120px" />
          </button>
        ))}
      </div>
    </div>
  );
}
