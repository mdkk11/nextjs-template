import { z } from "zod";

export const SeatCountSchema = z.int().positive().brand<"SeatCount">();
export const StorageGbSchema = z.int().positive().brand<"StorageGb">();
export const CentsSchema = z.int().nonnegative().brand<"Cents">();

export type SeatCount = z.infer<typeof SeatCountSchema>;
export type StorageGb = z.infer<typeof StorageGbSchema>;
export type Cents = z.infer<typeof CentsSchema>;
