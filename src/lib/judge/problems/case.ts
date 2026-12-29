import type { TestCase } from "../types";

export const t = (args: unknown[], expected: unknown): TestCase => ({ args, expected });
