import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import { DEFAULT_SITE_URL } from "@/lib/site-url";

export const MONTHLY_PATH = "/ssk-ai/monthly";
export const NOVEMBER_PATH = `${MONTHLY_PATH}/2026-11`;
export const TOOLS_PATH = "/ssk-ai/tools";
export const FINDER_PATH = `${TOOLS_PATH}/ai-model-finder`;

export function readReplayHtml(): string {
  return readFileSync(path.join(process.cwd(), "lib/ssk-ai/standalone/nov-2026/index.html"), "utf8");
}
export function readFinderHtml(): string {
  return readFileSync(path.join(process.cwd(), "lib/ssk-ai/standalone/finder/index.html"), "utf8");
}

type ShareImage = { url: string; width: number; height: number; alt: string };

export function experienceMetadata(
  route: string,
  title: string,
  description: string,
  type: "website" | "article" = "website",
  options: { socialTitle?: string; image?: ShareImage; publishedTime?: string } = {},
): Metadata {
  const url = `${DEFAULT_SITE_URL}${route}`;
  const image = options.image ?? { url: `${DEFAULT_SITE_URL}/ssk-ai/opengraph-image`, width: 1200, height: 630, alt: "SSK AI Hub" };
  const socialTitle = options.socialTitle ?? title;
  return {
    title: { absolute: title }, description,
    alternates: { canonical: url },
    openGraph: {
      type, title: socialTitle, description, url, siteName: "Ravindra SSK", images: [image],
      ...(options.publishedTime ? { publishedTime: options.publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
  };
}
