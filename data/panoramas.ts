export type EcosystemId = "selenge" | "dornogovi" | "khuvsgul" | "ulaanbaatar";

export interface Hotspot {
  id: string;
  yaw: string; // degrees, -180 (left) to 180 (right), 0 = centre of the image
  pitch: string; // degrees, -90 (down) to 90 (up)
  title: string;
  fact: string;
  lesson: string;
}
export interface Ecosystem {
  id: EcosystemId;
  aimag: string; // must match the region name used in /atlas.html
  ecosystem: string;
  blurb: string;
  src: string;
  credit: string;
  hotspots: Hotspot[];
}

const src = (id: EcosystemId) => `/panoramas/${id}-360.webp`;

export const ORDER: EcosystemId[] = ["selenge", "dornogovi", "khuvsgul", "ulaanbaatar"];

export const ECOSYSTEMS: Record<EcosystemId, Ecosystem> = {
  selenge: {
    id: "selenge", aimag: "Selenge", ecosystem: "Forest-steppe river valley",
    blurb: "Where northern forests meet open steppe.", src: src("selenge"), credit: "Illustrative 360° scene",
    hotspots: [
      { id: "forest", yaw: "-12deg", pitch: "-6deg", title: "Conifer forest", fact: "Forests hold soil in place and slow rain runoff, so rivers stay cleaner downstream.", lesson: "/lessons?lesson=grassland-roots" },
      { id: "river", yaw: "30deg", pitch: "-29deg", title: "River water", fact: "The Selenge River is the biggest river flowing into Lake Baikal.", lesson: "/lessons?lesson=soil-salinity" },
      { id: "slope", yaw: "13deg", pitch: "20deg", title: "Sunny slope", fact: "In Mongolia’s forest-steppe, trees mostly grow on cooler, moister north-facing slopes. Sunny south-facing slopes are usually grassy.", lesson: "/lessons?lesson=satellite-ndvi" },
    ],
  },
  dornogovi: {
    id: "dornogovi", aimag: "Dornogovi", ecosystem: "Gobi desert-steppe",
    blurb: "Sand, sun and very little rain.", src: src("dornogovi"), credit: "Illustrative 360° scene",
    hotspots: [
      { id: "herd", yaw: "2deg", pitch: "-8deg", title: "Grazing herds", fact: "When too many animals graze thin desert-steppe, plants can’t regrow and the land degrades. Rest periods help it recover.", lesson: "/lessons?lesson=land-rehabilitation" },
      { id: "tufts", yaw: "-56deg", pitch: "-22deg", title: "Plant tufts", fact: "Tough grass and shrub roots hold sandy soil together. Where plants disappear, wind starts moving the sand.", lesson: "/lessons?lesson=grassland-roots" },
      { id: "ripples", yaw: "-96deg", pitch: "-50deg", title: "Sand ripples", fact: "Ripples in the sand are shaped by wind. Bare sand is easy for wind to carry away.", lesson: "/lessons?lesson=soil-salinity" },
    ],
  },
  khuvsgul: {
    id: "khuvsgul", aimag: "Khövsgöl", ecosystem: "Taiga and alpine lake",
    blurb: "Mongolia’s deep blue northern lake country.", src: src("khuvsgul"), credit: "Illustrative 360° scene",
    // Placeholder positions: re-aim these once the panorama is added.
    hotspots: [
      { id: "lake", yaw: "0deg", pitch: "-15deg", title: "Lake Khövsgöl", fact: "Lake Khövsgöl holds most of Mongolia’s fresh surface water.", lesson: "/lessons?lesson=satellite-ndvi" },
      { id: "taiga", yaw: "60deg", pitch: "5deg", title: "Taiga forest", fact: "Much taiga ground has permafrost, frozen soil that can thaw as the climate warms.", lesson: "/lessons?lesson=climate-warming" },
    ],
  },
  ulaanbaatar: {
    id: "ulaanbaatar", aimag: "Ulaanbaatar", ecosystem: "Tuul River valley city",
    blurb: "A capital in a cold river valley.", src: src("ulaanbaatar"), credit: "Illustrative 360° scene",
    // Placeholder positions: re-aim these once the panorama is added.
    hotspots: [
      { id: "smoke", yaw: "20deg", pitch: "5deg", title: "Winter smoke", fact: "In winter, cold air can trap smoke from stoves low in the valley, which is why city air gets so polluted.", lesson: "/lessons?lesson=climate-warming" },
      { id: "tuul", yaw: "-40deg", pitch: "-15deg", title: "Tuul River", fact: "Green spaces along rivers cool the city and help soil soak up rain.", lesson: "/lessons?lesson=land-rehabilitation" },
    ],
  },
};
