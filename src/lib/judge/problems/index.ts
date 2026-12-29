import type { CodeProblem } from "../types";
import { EASY } from "./easy";
import { HARD } from "./hard";
import { MEDIUM } from "./medium";

export const CODE_PROBLEMS: CodeProblem[] = [...EASY, ...MEDIUM, ...HARD];
const BY_SLUG = new Map(CODE_PROBLEMS.map((p) => [p.slug, p]));
export const codeProblem = (slug: string) => BY_SLUG.get(slug);
