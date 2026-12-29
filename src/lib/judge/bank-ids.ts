/**
 * The bank question each coding problem belongs to, kept apart from the problems
 * so a page can ask "does this one run here?" without loading every test.
 */
export const BANK_IDS: Record<string, string> = {
  "two-sum": "dsa-022",
  "best-time-to-buy-and-sell-stock": "dsa-001",
  "contains-duplicate": "dsa-023",
  "valid-anagram": "dsa-024",
  "valid-parentheses": "dsa-092",
  "valid-palindrome": "dsa-048",
  "binary-search": "dsa-072",
  "reverse-linked-list": "dsa-109",
  "merge-two-sorted-lists": "dsa-113",
  "maximum-depth-of-binary-tree": "dsa-122",
  "invert-binary-tree": "dsa-125",
  "climbing-stairs": "dsa-184",
  "maximum-subarray": "dsa-002",
  "move-zeroes": "dsa-009",
  "longest-substring-without-repeating-characters": "dsa-061",
  "number-of-islands": "dsa-138",
  "3sum": "dsa-051",
  "merge-intervals": "dsa-206",
  "coin-change": "dsa-190",
  "product-of-array-except-self": "dsa-004",
  "group-anagrams": "dsa-025",
  "container-with-most-water": "dsa-054",
  "search-in-rotated-sorted-array": "dsa-076",
  "binary-tree-level-order-traversal": "dsa-128",
  "course-schedule": "dsa-145",
  "top-k-frequent-elements": "dsa-155",
  "subarray-sum-equals-k": "dsa-026",
  "kth-largest-element-in-an-array": "dsa-154",
  "house-robber": "dsa-186",
  "word-break": "dsa-189",
  "longest-increasing-subsequence": "dsa-195",
  "daily-temperatures": "dsa-096",
  "trapping-rain-water": "dsa-055",
  "sliding-window-maximum": "dsa-104",
  "minimum-window-substring": "dsa-065",
  "edit-distance": "dsa-198",
};

const SLUGS = new Map(Object.entries(BANK_IDS).map(([slug, id]) => [id, slug]));
/** The coding problem behind a bank question, if it has one. */
export const slugForQuestion = (id: string) => SLUGS.get(id);
