export const site = {
  id: "yokoso",
  address: "2nd Floor, Al-Madani Tower, Mirboxtula, Sylhet, Bangladesh",
  phone: "+880 1841-965676",
  email: "yokoso.syl@gmail.com",
  Facebook: "https://facebook.com/yokosobd",
  Instagram: "https://instagram.com/yokosobd",
  Directions: "https://maps.app.goo.gl/cmvppiuxLpA1527q9",
  zone: "Asia/Dhaka",
  open: 750,
  friday: 840,
  close: 1380,
};
const blender = process.env.NEXT_PUBLIC_FLOOR !== "v1";
const enhanced = blender && process.env.NEXT_PUBLIC_FLOOR !== "v2";
export const floor = {
  id: "main",
  version: enhanced ? 3 : blender ? 2 : 1,
  model: enhanced
    ? "/models/restaurant-v3.glb"
    : blender
      ? "/models/restaurant-v2.glb"
      : "/models/restaurant.glb",
  mobileModel: enhanced ? "/models/restaurant-v3-mobile.glb" : undefined,
  entryX: blender ? -2.27 : 0,
  preview: enhanced
    ? "/images/preview-v4.webp"
    : blender
      ? "/images/preview-v3.webp"
      : "/images/preview.webp",
  width: 14,
  depth: 11,
};
export const tables = Array.from({ length: 9 }, (_, i) => {
  const id = "T0" + (i + 1),
    capacity = i < 3 ? 2 : i < 7 ? 4 : 6;
  return {
    id,
    label: id,
    floor: floor.id,
    capacity,
    zone:
      i < 3
        ? "Window seats"
        : i < 6
          ? "Central lounge"
          : i === 6
            ? "Banquette"
            : "Group dining",
    shape: i >= 3 && i < 6 ? "round" : "rectangle",
    x: ((i % 3) - 1) * 4.4,
    z: (Math.floor(i / 3) - 1) * 3.55,
    mesh: "table_" + id,
    active: i !== 6,
  };
});
export type Table = (typeof tables)[number];
export const tour = "/floor-plan?mode=explore";
