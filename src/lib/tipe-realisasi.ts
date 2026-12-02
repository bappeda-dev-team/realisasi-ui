import { TipeRealisasi } from "@/types";

export const DEFAULT_TIPE_REALISASI: TipeRealisasi = "KUMULATIF";

export const TIPE_REALISASI_OPTIONS: { label: string; value: TipeRealisasi }[] = [
  { label: "KUMULATIF", value: "KUMULATIF" },
  { label: "NON-KUMULATIF", value: "NON_KUMULATIF" },
];

export const getTipeRealisasiOrDefault = (
  value: TipeRealisasi | null | undefined,
): TipeRealisasi => value ?? DEFAULT_TIPE_REALISASI;
