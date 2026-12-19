export const STATION_OBJECTS = [
  { id: "case", name: "Kompyuter korpusi" },
  { id: "desk", name: "Kompyuter stoli" },
  { id: "monitor", name: "Monitor" },
  { id: "keyboard", name: "Mexanik klaviatura" },
  { id: "mouse", name: "Gaming sichqoncha" },
  { id: "speakers", name: "Akustik tizim" },
  { id: "headphones", name: "Quloqchin" },
  { id: "chair", name: "Gaming kreslo" },
] as const;

export type StationObjectId = (typeof STATION_OBJECTS)[number]["id"];
