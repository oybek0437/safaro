import type { ImageId } from "@/data/showcase.types";

/** Public path of a showcase photo (see data/imageCredits.ts for credits). */
export function imageSrc(id: ImageId): string {
  return `/images/${id}.jpg`;
}
