import { ComponentRegistry, type ComponentManifest } from "@designos/core";
import type { ComponentType, ReactNode } from "react";
import PageManifest from "../tailwind/Page.designos.json";
import BannerManifest from "../tailwind/blocks/banner/Banner.designos.json";
import ContactManifest from "../tailwind/blocks/contact/Contact.designos.json";
import ContainerManifest from "../tailwind/blocks/container/Container.designos.json";
import ContentManifest from "../tailwind/blocks/content/Content.designos.json";
import CtaManifest from "../tailwind/blocks/cta/Cta.designos.json";
import DividerManifest from "../tailwind/blocks/divider/Divider.designos.json";
import FaqManifest from "../tailwind/blocks/faq/Faq.designos.json";
import FeaturesManifest from "../tailwind/blocks/features/Features.designos.json";
import FooterManifest from "../tailwind/blocks/footer/Footer.designos.json";
import GalleryManifest from "../tailwind/blocks/gallery/Gallery.designos.json";
import HeroManifest from "../tailwind/blocks/hero/Hero.designos.json";
import ImageManifest from "../tailwind/blocks/image/Image.designos.json";
import LogoCloudManifest from "../tailwind/blocks/logocloud/Logocloud.designos.json";
import NavbarManifest from "../tailwind/blocks/navbar/Navbar.designos.json";
import NewsletterManifest from "../tailwind/blocks/newsletter/Newsletter.designos.json";
import PricingManifest from "../tailwind/blocks/pricing/Pricing.designos.json";
import StatsManifest from "../tailwind/blocks/stats/Stats.designos.json";
import TeamManifest from "../tailwind/blocks/team/Team.designos.json";
import TestimonialsManifest from "../tailwind/blocks/testimonials/Testimonials.designos.json";
import VideoManifest from "../tailwind/blocks/video/Video.designos.json";
import { blockMetadata, categories } from "../tailwind/block-metadata";
import type { BlockConfig, BlockType, ThemeConfig } from "../tailwind/blocks/types";
import { BannerBlock } from "../tailwind/blocks/banner/BannerBlock";
import { ContactBlock } from "../tailwind/blocks/contact/ContactBlock";
import { ContentBlock } from "../tailwind/blocks/content/ContentBlock";
import { CtaBlock } from "../tailwind/blocks/cta/CtaBlock";
import { DividerBlock } from "../tailwind/blocks/divider/DividerBlock";
import { FaqBlock } from "../tailwind/blocks/faq/FaqBlock";
import { FeaturesBlock } from "../tailwind/blocks/features/FeaturesBlock";
import { FooterBlock } from "../tailwind/blocks/footer/FooterBlock";
import { GalleryBlock } from "../tailwind/blocks/gallery/GalleryBlock";
import { HeroBlock } from "../tailwind/blocks/hero/HeroBlock";
import { ImageBlock } from "../tailwind/blocks/image/ImageBlock";
import { LogoCloudBlock } from "../tailwind/blocks/logocloud/LogoCloudBlock";
import { NavbarBlock } from "../tailwind/blocks/navbar/NavbarBlock";
import { NewsletterBlock } from "../tailwind/blocks/newsletter/NewsletterBlock";
import { PricingBlock } from "../tailwind/blocks/pricing/PricingBlock";
import { StatsBlock } from "../tailwind/blocks/stats/StatsBlock";
import { TeamBlock } from "../tailwind/blocks/team/TeamBlock";
import { TestimonialsBlock } from "../tailwind/blocks/testimonials/TestimonialsBlock";
import { VideoBlock } from "../tailwind/blocks/video/VideoBlock";

export type { BlockConfig, BlockType, ThemeConfig };
export { blockMetadata, categories };
export { FeaturesBlock };

const manifests: ComponentManifest[] = [
  PageManifest,
  BannerManifest,
  ContainerManifest,
  CtaManifest,
  DividerManifest,
  ContactManifest,
  ContentManifest,
  FaqManifest,
  FeaturesManifest,
  FooterManifest,
  GalleryManifest,
  HeroManifest,
  ImageManifest,
  LogoCloudManifest,
  NavbarManifest,
  NewsletterManifest,
  PricingManifest,
  StatsManifest,
  TeamManifest,
  TestimonialsManifest,
  VideoManifest,
] as ComponentManifest[];

export function createTailwindRegistry(): ComponentRegistry {
  const registry = new ComponentRegistry();
  for (const manifest of manifests) registry.register(manifest);
  return registry;
}

export const tailwindRegistry = createTailwindRegistry();

export type TailwindPreviewComponent = ComponentType<Record<string, unknown>>;
type BlockRenderer = ComponentType<{ block: BlockConfig }>;

function asPreview(type: BlockType, Renderer: BlockRenderer): TailwindPreviewComponent {
  return function TailwindBlockPreview(props) {
    const { variant, ...componentProps } = props;
    const block: BlockConfig = {
      id: "designos-editor-preview",
      type,
      variant: typeof variant === "string" ? variant : "default",
      props: componentProps,
    };
    return (
      <div className="scroll-revealed" data-tailwind-block-wrapper="true" style={{ display: "contents" }}>
        <Renderer block={block} />
      </div>
    );
  };
}

function PagePreview({ children }: { children?: ReactNode }) {
  return <main className="min-h-screen bg-bg-0 text-text-0">{children}</main>;
}

function ContainerPreview({ children, maxWidth, padding, background }: Record<string, unknown>) {
  const width = maxWidth === "narrow" ? "max-w-3xl" : maxWidth === "full" ? "max-w-none" : "max-w-7xl";
  const pad = typeof padding === "number" ? `${padding}px` : "48px";
  const backgroundClass = background === "transparent" ? "" : "bg-bg-1";
  return (
    <div className="scroll-revealed" data-tailwind-block-wrapper="true" style={{ display: "contents" }}>
      <section className={`mx-auto w-full ${width} ${backgroundClass}`} style={{ padding: pad }}>{children as ReactNode}</section>
    </div>
  );
}

export const tailwindComponents: Record<string, TailwindPreviewComponent> = {
  Page: PagePreview,
  banner: asPreview("banner", BannerBlock),
  container: ContainerPreview,
  cta: asPreview("cta", CtaBlock),
  divider: asPreview("divider", DividerBlock),
  contact: asPreview("contact", ContactBlock),
  content: asPreview("content", ContentBlock),
  faq: asPreview("faq", FaqBlock),
  features: asPreview("features", FeaturesBlock),
  footer: asPreview("footer", FooterBlock),
  gallery: asPreview("gallery", GalleryBlock),
  hero: asPreview("hero", HeroBlock),
  image: asPreview("image", ImageBlock),
  logocloud: asPreview("logocloud", LogoCloudBlock),
  navbar: asPreview("navbar", NavbarBlock),
  newsletter: asPreview("newsletter", NewsletterBlock),
  pricing: asPreview("pricing", PricingBlock),
  stats: asPreview("stats", StatsBlock),
  team: asPreview("team", TeamBlock),
  testimonials: asPreview("testimonials", TestimonialsBlock),
  video: asPreview("video", VideoBlock),
};
