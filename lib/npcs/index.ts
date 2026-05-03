import ahmetPm from "./ahmet-pm";
import selinDev from "./selin-dev";
import mertData from "./mert-data";
import hakanMusteri from "./hakan-musteri";

export { ahmetPm, selinDev, mertData, hakanMusteri };
export type { NPC } from "./ahmet-pm";

export const allNPCs: Record<string, typeof ahmetPm> = {
  "ahmet-pm": ahmetPm,
  "selin-dev": selinDev,
  "mert-data": mertData,
  "hakan-musteri": hakanMusteri,
};
