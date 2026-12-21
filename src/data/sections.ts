import { categories } from "../categories.ts";
import { listed } from "./review.ts";

const used = new Set(listed.map((entry) => entry.category));

/** The categories with something to show. An empty one gets no page or link. */
export const sections = categories.filter(({ slug }) => used.has(slug));
