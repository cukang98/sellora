import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import { routes } from "@/lib/routes";
import styles from "./index.module.css";

type PromoTile = {
  title: string;
  items: string[];
  link: string;
  href?: string;
};

export function PromoRail({ tiles }: { tiles: PromoTile[] }) {
  return (
    <Container className={styles.rail}>
      {tiles.map((tile) => (
        <Link href={tile.href ?? routes.products} className={styles.card} key={tile.title}>
          <h3>{tile.title}</h3>
          <div className={styles.thumbGrid}>
            {tile.items.length > 0
              ? tile.items.map((src, idx) => (
                  <div className={styles.thumb} key={`${tile.title}-${idx}`}>
                    <Image src={src} alt="" fill sizes="200px" />
                  </div>
                ))
              : Array.from({ length: 4 }).map((_, idx) => (
                  <div className={styles.thumb} key={`${tile.title}-${idx}`} />
                ))}
          </div>
          <span className={styles.link}>
            {tile.link} <ChevronRight size={14} style={{ verticalAlign: "middle" }} />
          </span>
        </Link>
      ))}
    </Container>
  );
}
