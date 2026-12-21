import type { Entry } from "../types.ts";
import curated from "./entries.json";
import imported from "./entries-import.json";

export const entries = [...curated, ...imported] as Entry[];
