import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/app/(storefront)/_components/Common/Button";
import { Container } from "@/app/(storefront)/_components/Common/Container";
import styles from "./index.module.css";

type HeroSlide = {
  image?: string;
  tagline: string;
  title: string;
  subtitle: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
};

type HeroTile = {
  label: string;
  sub: string;
  image: string;
  href: string;
};

export function HeroSection({
  slide,
  tiles,
  children,
}: {
  slide: HeroSlide;
  tiles: HeroTile[];
  children?: ReactNode;
}) {
  return (
    <section className={styles.band}>
      <Container className={styles.grid}>
        <Link href={slide.primary.href} className={styles.poster}>
          {slide.image ? (
            <Image src={slide.image} alt={slide.title} fill sizes="(max-width: 1080px) 100vw, 65vw" priority />
          ) : null}
          <div className={styles.scrim} />
          <div className={styles.content}>
            <p className={styles.tagline}>{slide.tagline}</p>
            <h1 className={styles.title}>{slide.title}</h1>
            <p className={styles.subtitle}>{slide.subtitle}</p>
            <div className={styles.actions}>
              <Button as="span" variant="yellow">
                {slide.primary.label}
              </Button>
              <Button as="span" variant="ghost">
                {slide.secondary.label}
              </Button>
            </div>
          </div>
        </Link>

        <div className={styles.side}>
          {tiles.map((tile) => (
            <Link href={tile.href} className={styles.mini} key={tile.label}>
              <Image src={tile.image} alt={tile.label} fill sizes="(max-width: 1080px) 50vw, 22vw" />
              <div className={styles.miniOverlay}>
                <strong>{tile.label}</strong>
                <span>{tile.sub}</span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
      {children}
    </section>
  );
}
