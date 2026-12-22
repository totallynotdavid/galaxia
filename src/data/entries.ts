import type { Entry } from "../types.ts";
import list from "./entries.json";

// `bun run lint:entries` checks the shape that this cast assumes.
export const entries = list as Entry[];
