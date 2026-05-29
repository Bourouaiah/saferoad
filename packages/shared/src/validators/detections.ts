import { z } from "zod";
import { PlateLooseSchema } from "./plates";

export const ViolationTypeSchema = z.enum(["no_seatbelt", "phone_use"]);

export const DetectionPayloadSchema = z.object({
  plate: PlateLooseSchema,
  violation_type: ViolationTypeSchema,
  confidence: z.number().min(0).max(1),
  timestamp: z.string().datetime(),
  camera_id: z.string().min(1).max(128),
  image_url: z.string().url(),
  model_version: z.string().min(1).max(64).optional(),
});

export type DetectionPayload = z.infer<typeof DetectionPayloadSchema>;

