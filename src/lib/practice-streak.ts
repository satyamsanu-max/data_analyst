/**
 * The warm-up streak: correct submissions in a row, across SQL and DSA.
 *
 * It goes up when a submission passes and back to 0 when one fails. A question
 * counts once per streak, or sending the same answer again would push it up
 * for nothing. Run never touches it, and neither does code that won't compile
 * or a runner that is down: only an answer that was actually marked can.
 */
export type Streak = { current: number; best: number; counted: string[] };
export const NO_STREAK: Streak = { current: 0, best: 0, counted: [] };

export function afterSubmit(s: Streak, id: string, passed: boolean): Streak {
  if (!passed) return { current: 0, best: s.best, counted: [] };
  if (s.counted.includes(id)) return s;
  const current = s.current + 1;
  return { current, best: Math.max(s.best, current), counted: [...s.counted, id] };
}
