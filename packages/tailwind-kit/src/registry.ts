import { ComponentRegistry, type ComponentManifest } from "@designos/core";
import PageManifest from "./tailwind/Page.designos.json";
import BannerManifest from "./tailwind/blocks/banner/Banner.designos.json";
import ContactManifest from "./tailwind/blocks/contact/Contact.designos.json";
import ContainerManifest from "./tailwind/blocks/container/Container.designos.json";
import ContentManifest from "./tailwind/blocks/content/Content.designos.json";
import CtaManifest from "./tailwind/blocks/cta/Cta.designos.json";
import DividerManifest from "./tailwind/blocks/divider/Divider.designos.json";
import FaqManifest from "./tailwind/blocks/faq/Faq.designos.json";
import FeaturesManifest from "./tailwind/blocks/features/Features.designos.json";
import FooterManifest from "./tailwind/blocks/footer/Footer.designos.json";
import GalleryManifest from "./tailwind/blocks/gallery/Gallery.designos.json";
import HeroManifest from "./tailwind/blocks/hero/Hero.designos.json";
import ImageManifest from "./tailwind/blocks/image/Image.designos.json";
import LogoCloudManifest from "./tailwind/blocks/logocloud/Logocloud.designos.json";
import NavbarManifest from "./tailwind/blocks/navbar/Navbar.designos.json";
import NewsletterManifest from "./tailwind/blocks/newsletter/Newsletter.designos.json";
import PricingManifest from "./tailwind/blocks/pricing/Pricing.designos.json";
import StatsManifest from "./tailwind/blocks/stats/Stats.designos.json";
import TeamManifest from "./tailwind/blocks/team/Team.designos.json";
import TestimonialsManifest from "./tailwind/blocks/testimonials/Testimonials.designos.json";
import VideoManifest from "./tailwind/blocks/video/Video.designos.json";
import { blockMetadata, categories } from "./tailwind/block-metadata";

export type { BlockConfig, BlockType, ThemeConfig } from "./tailwind/blocks/types";
export { blockMetadata, categories };

const manifests: ComponentManifest[] = [
  PageManifest,
  BannerManifest,
  ContactManifest,
  ContainerManifest,
  ContentManifest,
  CtaManifest,
  DividerManifest,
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
