import { z } from "zod";

export const PlateRawSchema = z.string().min(1).max(32);

export const WilayaCodeSchema = z.number().int().min(1).max(58);

/**
 * MVP: allow many separators; final validation done server-side after normalization.
 * Accepts examples like: "16·412·A", "16-412-A", "16 412 A".
 */
export const PlateLooseSchema = z
  .string()
  .min(4)
  .max(32)
  .regex(/^[0-9A-Za-z·\-\s]+$/);

