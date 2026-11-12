import type { AlokasiItem } from "@/types/domain";

const seed: AlokasiItem[] = [
  {
    id: "ali-01",
    alokasiId: "alc-01",
    anggaranItemId: "bgt-01",
    nominal: 74_000_000,
  },
  {
    id: "ali-02",
    alokasiId: "alc-02",
    anggaranItemId: "bgt-02",
    nominal: 20_000_000,
  },
  {
    id: "ali-03",
    alokasiId: "alc-01",
    anggaranItemId: "bgt-03",
    nominal: 6_000_000,
  },
  {
    id: "ali-04",
    alokasiId: "alc-03",
    anggaranItemId: "bgt-07",
    nominal: 40_000_000,
  },
  {
    id: "ali-05",
    alokasiId: "alc-04",
    anggaranItemId: "bgt-05",
    nominal: 5_000_000,
  },
];

let alokasiItemData: AlokasiItem[] = [...seed];

export function listAlokasiItem(anggaranItemId?: string): AlokasiItem[] {
  const items = anggaranItemId
    ? alokasiItemData.filter((item) => item.anggaranItemId === anggaranItemId)
    : alokasiItemData;
  return [...items];
}

export function listAlokasiItemByAlokasi(alokasiId: string): AlokasiItem[] {
  return alokasiItemData.filter((item) => item.alokasiId === alokasiId);
}

export function createAlokasiItem(input: Omit<AlokasiItem, "id">): AlokasiItem {
  const item: AlokasiItem = {
    ...input,
    id: `ali-${crypto.randomUUID().slice(0, 8)}`,
  };
  alokasiItemData = [item, ...alokasiItemData];
  return item;
}
