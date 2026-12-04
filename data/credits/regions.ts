import type { PhotoCredit } from "../explore.types";

/** Credits for photos in public/images/regions/, keyed by region id (filled by the content task). */
export const REGION_PHOTOS: Record<string, PhotoCredit> = {
  karakalpakstan: {
    src: "/images/regions/karakalpakstan.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Moynaq,_Aral_Lake,_Ship_Wrecks,_Uzbekistan.jpg",
    author: "THORSTEN",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 1400,
    height: 931,
  },
  navoi: {
    src: "/images/regions/navoi.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Nuratau_mountains_and_Aydar_lake.jpg",
    author: "Carpodacus",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 1400,
    height: 1022,
  },
  surkhandarya: {
    src: "/images/regions/surkhandarya.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Qoratepa_yodgorligi._Stupa._01.jpg",
    author: "Iaa2023",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 1400,
    height: 879,
  },
  jizzakh: {
    src: "/images/regions/jizzakh.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Landscape_of_the_Zaamin_National_park.jpg",
    author: "Humoyun Mehridinov",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    width: 1400,
    height: 933,
  },
};
