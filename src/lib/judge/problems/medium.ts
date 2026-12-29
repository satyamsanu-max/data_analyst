import type { CodeProblem } from "../types";
import { t } from "./case";

export const MEDIUM: CodeProblem[] = [
  {
    slug: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    level: "Medium",
    topic: "Sliding Window",
    statement:
      "Return the length of the longest unbroken stretch of the text in which no character appears twice.",
    notes: ["The text may be empty, and may contain digits, spaces and symbols."],
    hint: "Grow a window to the right. When a character repeats, how far must the left edge jump?",
    approach:
      "Remember the last position of each character. When one repeats inside the window, move the left edge just past its last position. Track the widest window. O(n) time.",
    fn: "lengthOfLongestSubstring",
    params: [["s", "string"]],
    returns: "int",
    tests: [
      t(["abcadbe"], 5),
      t(["zzzz"], 1),
      t([""], 0),
      t([" "], 1),
      t(["pwwkew"], 3),
      t(["abba"], 2),
      t(["dvdf"], 3),
      t(["a1b2 c3!a"], 8),
      t(["abcdefghij".repeat(300)], 10),
    ],
    solution: {
      python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last, left, best = {}, 0, 0
        for right, c in enumerate(s):
            if last.get(c, -1) >= left:
                left = last[c] + 1
            last[c] = right
            best = max(best, right - left + 1)
        return best`,
      cpp: `class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_map<char, int> last;
        int left = 0, best = 0;
        for (int right = 0; right < (int)s.size(); right++) {
            auto it = last.find(s[right]);
            if (it != last.end() && it->second >= left) left = it->second + 1;
            last[s[right]] = right;
            best = max(best, right - left + 1);
        }
        return best;
    }
};`,
      java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            left = Math.max(left, last.getOrDefault(c, -1) + 1);
            last.put(c, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}`,
    },
  },
  {
    slug: "number-of-islands",
    title: "Number of Islands",
    level: "Medium",
    topic: "Graphs",
    statement:
      'A map is a grid of "1" for land and "0" for water. Land cells that touch up, down, left or right belong to one island. Return how many islands there are.',
    notes: ["Cells that touch only at a corner are not joined."],
    hint: "When you find land you haven't visited, explore all of its island before you move on.",
    approach:
      "Scan every cell. On unvisited land, add one to the count and flood outwards with DFS or BFS, marking cells as visited. Each cell is visited once, so O(rows × columns).",
    fn: "numIslands",
    params: [["grid", "char[][]"]],
    returns: "int",
    tests: [
      t(
        [
          [
            ["1", "1", "0"],
            ["0", "0", "0"],
            ["0", "1", "1"],
          ],
        ],
        2,
      ),
      t(
        [
          [
            ["1", "0"],
            ["0", "1"],
          ],
        ],
        2,
      ),
      t([[["0"]]], 0),
      t([[["1"]]], 1),
      t(
        [
          [
            ["1", "1", "1"],
            ["1", "0", "1"],
            ["1", "1", "1"],
          ],
        ],
        1,
      ),
      t([[["1", "0", "1", "0", "1"]]], 3),
      t(
        [
          [
            ["1", "1", "0", "0"],
            ["1", "0", "0", "1"],
            ["0", "0", "1", "1"],
            ["1", "0", "0", "0"],
          ],
        ],
        3,
      ),
      t([Array.from({ length: 40 }, () => Array.from({ length: 40 }, () => "1"))], 1),
    ],
    solution: {
      python: `class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        rows, cols, count = len(grid), len(grid[0]), 0
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] != "1":
                    continue
                count += 1
                grid[r][c] = "0"
                stack = [(r, c)]
                while stack:
                    y, x = stack.pop()
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < rows and 0 <= nx < cols and grid[ny][nx] == "1":
                            grid[ny][nx] = "0"
                            stack.append((ny, nx))
        return count`,
      cpp: `class Solution {
    void sink(vector<vector<char>>& g, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
        g[r][c] = '0';
        sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
    }
public:
    int numIslands(vector<vector<char>>& grid) {
        int count = 0;
        for (int r = 0; r < (int)grid.size(); r++)
            for (int c = 0; c < (int)grid[0].size(); c++)
                if (grid[r][c] == '1') { count++; sink(grid, r, c); }
        return count;
    }
};`,
      java: `class Solution {
    private void sink(char[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
        g[r][c] = '0';
        sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
    }
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                if (grid[r][c] == '1') { count++; sink(grid, r, c); }
        return count;
    }
}`,
    },
  },
  {
    slug: "3sum",
    title: "3Sum",
    level: "Medium",
    topic: "Two Pointers",
    statement:
      "Return every different set of three numbers from the list that adds up to 0. Each number in the list can be used once per set.",
    notes: [
      "Sets, and the numbers inside them, can be in any order.",
      "Don't return the same three values twice.",
    ],
    hint: "Sort first. Fix one number, then the rest is finding a pair in a sorted list.",
    approach:
      "Sort. For each number, run two pointers over the rest looking for the opposite sum, and skip repeated values so each set appears once. O(n²) time.",
    fn: "threeSum",
    params: [["nums", "int[]"]],
    returns: "int[][]",
    order: "any-deep",
    tests: [
      t(
        [[-3, 1, 2, 0, -1]],
        [
          [-3, 1, 2],
          [-1, 0, 1],
        ],
      ),
      t([[1, 2, 3]], []),
      t([[0, 0, 0, 0]], [[0, 0, 0]]),
      t(
        [[-1, 0, 1, 2, -1, -4]],
        [
          [-1, -1, 2],
          [-1, 0, 1],
        ],
      ),
      t([[-2, 0, 0, 2, 2]], [[-2, 0, 2]]),
      t([[3, -2, -1]], [[-2, -1, 3]]),
      t(
        [[-4, -2, -2, 0, 1, 2, 2, 4]],
        [
          [-4, 0, 4],
          [-4, 2, 2],
          [-2, -2, 4],
          [-2, 0, 2],
        ],
      ),
      t([Array.from({ length: 900 }, (_, i) => i + 1)], []),
    ],
    solution: {
      python: `class Solution:
    def threeSum(self, nums: List[int]) -> List[List[int]]:
        nums.sort()
        found = []
        for i, a in enumerate(nums):
            if a > 0:
                break
            if i and a == nums[i - 1]:
                continue
            left, right = i + 1, len(nums) - 1
            while left < right:
                total = a + nums[left] + nums[right]
                if total < 0:
                    left += 1
                elif total > 0:
                    right -= 1
                else:
                    found.append([a, nums[left], nums[right]])
                    left += 1
                    while left < right and nums[left] == nums[left - 1]:
                        left += 1
        return found`,
      cpp: `class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        vector<vector<int>> found;
        for (int i = 0; i < (int)nums.size() && nums[i] <= 0; i++) {
            if (i && nums[i] == nums[i - 1]) continue;
            int left = i + 1, right = (int)nums.size() - 1;
            while (left < right) {
                int total = nums[i] + nums[left] + nums[right];
                if (total < 0) left++;
                else if (total > 0) right--;
                else {
                    found.push_back({nums[i], nums[left++], nums[right]});
                    while (left < right && nums[left] == nums[left - 1]) left++;
                }
            }
        }
        return found;
    }
};`,
      java: `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> found = new ArrayList<>();
        for (int i = 0; i < nums.length && nums[i] <= 0; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int left = i + 1, right = nums.length - 1;
            while (left < right) {
                int total = nums[i] + nums[left] + nums[right];
                if (total < 0) left++;
                else if (total > 0) right--;
                else {
                    found.add(List.of(nums[i], nums[left++], nums[right]));
                    while (left < right && nums[left] == nums[left - 1]) left++;
                }
            }
        }
        return found;
    }
}`,
    },
  },
  {
    slug: "merge-intervals",
    title: "Merge Intervals",
    level: "Medium",
    topic: "Intervals",
    statement:
      "Each pair [start, end] is a time range. Join every group of ranges that overlap and return the ranges that remain.",
    notes: [
      "Ranges that only touch, such as [1,4] and [4,6], count as overlapping.",
      "Return them in any order.",
    ],
    hint: "Sort by start time. Then each range can only overlap the one you are currently building.",
    approach:
      "Sort by start. If the next range starts before the current one ends, stretch the current end. Otherwise start a new range. O(n log n) time.",
    fn: "merge",
    params: [["intervals", "int[][]"]],
    returns: "int[][]",
    order: "any",
    tests: [
      t(
        [
          [
            [1, 4],
            [3, 6],
            [8, 10],
          ],
        ],
        [
          [1, 6],
          [8, 10],
        ],
      ),
      t(
        [
          [
            [1, 4],
            [4, 6],
          ],
        ],
        [[1, 6]],
      ),
      t([[[5, 7]]], [[5, 7]]),
      t(
        [
          [
            [6, 8],
            [1, 9],
            [2, 4],
          ],
        ],
        [[1, 9]],
      ),
      t(
        [
          [
            [3, 4],
            [1, 2],
          ],
        ],
        [
          [1, 2],
          [3, 4],
        ],
      ),
      t(
        [
          [
            [1, 4],
            [0, 0],
          ],
        ],
        [
          [0, 0],
          [1, 4],
        ],
      ),
      t(
        [
          [
            [2, 3],
            [4, 5],
            [6, 7],
            [1, 10],
          ],
        ],
        [[1, 10]],
      ),
      t(
        [
          [
            [1, 3],
            [2, 6],
            [8, 10],
            [15, 18],
            [17, 20],
          ],
        ],
        [
          [1, 6],
          [8, 10],
          [15, 20],
        ],
      ),
    ],
    solution: {
      python: `class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        intervals.sort()
        joined = [intervals[0]]
        for start, end in intervals[1:]:
            if start <= joined[-1][1]:
                joined[-1][1] = max(joined[-1][1], end)
            else:
                joined.append([start, end])
        return joined`,
      cpp: `class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> joined;
        for (auto& r : intervals) {
            if (!joined.empty() && r[0] <= joined.back()[1]) joined.back()[1] = max(joined.back()[1], r[1]);
            else joined.push_back(r);
        }
        return joined;
    }
};`,
      java: `class Solution {
    public List<List<Integer>> merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<List<Integer>> joined = new ArrayList<>();
        int start = intervals[0][0], end = intervals[0][1];
        for (int[] r : intervals) {
            if (r[0] <= end) end = Math.max(end, r[1]);
            else { joined.add(List.of(start, end)); start = r[0]; end = r[1]; }
        }
        joined.add(List.of(start, end));
        return joined;
    }
}`,
    },
  },
  {
    slug: "coin-change",
    title: "Coin Change",
    level: "Medium",
    topic: "Dynamic Programming",
    statement:
      "You have coins of the given values, as many of each as you like. Return the fewest coins that make exactly the amount, or -1 if it can't be done.",
    notes: ["An amount of 0 needs 0 coins."],
    hint: "Taking the biggest coin first can fail. If you knew the best answer for every smaller amount, how would you get this one?",
    approach:
      "Build up best[a] for each amount from 1. It is 1 plus the smallest best[a - coin] over all coins that fit. O(amount × coins) time.",
    fn: "coinChange",
    params: [
      ["coins", "int[]"],
      ["amount", "int"],
    ],
    returns: "int",
    tests: [
      t([[1, 5, 7], 10], 2),
      t([[4], 6], -1),
      t([[1], 0], 0),
      t([[1, 3, 4], 6], 2),
      t([[2, 5, 10, 1], 27], 4),
      t([[186, 419, 83, 408], 6249], 20),
      t([[3, 7], 5], -1),
      t([[1, 2, 5], 5000], 1000),
    ],
    solution: {
      python: `class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        best = [0] + [inf] * amount
        for a in range(1, amount + 1):
            for c in coins:
                if c <= a:
                    best[a] = min(best[a], best[a - c] + 1)
        return best[amount] if best[amount] < inf else -1`,
      cpp: `class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        vector<int> best(amount + 1, amount + 1);
        best[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a) best[a] = min(best[a], best[a - c] + 1);
        return best[amount] > amount ? -1 : best[amount];
    }
};`,
      java: `class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] best = new int[amount + 1];
        Arrays.fill(best, amount + 1);
        best[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
        return best[amount] > amount ? -1 : best[amount];
    }
}`,
    },
  },
  {
    slug: "product-of-array-except-self",
    title: "Product of Array Except Self",
    level: "Medium",
    topic: "Arrays",
    statement:
      "For each position, return the product of every other number in the list. Do it without dividing.",
    notes: ["The list has at least two numbers.", "Answers fit in a normal 32-bit integer."],
    hint: "Everything except this number is what's on its left times what's on its right.",
    approach:
      "One pass from the left stores the product of everything before each position. A second pass from the right multiplies in everything after it. O(n) time, no extra list needed.",
    fn: "productExceptSelf",
    params: [["nums", "int[]"]],
    returns: "int[]",
    tests: [
      t([[2, 3, 5]], [15, 10, 6]),
      t([[4, 0, 2]], [0, 8, 0]),
      t([[1, 2, 3, 4]], [24, 12, 8, 6]),
      t([[0, 0, 7]], [0, 0, 0]),
      t([[-1, 3]], [3, -1]),
      t([[-1, 1, 0, -3, 3]], [0, 0, 9, 0, 0]),
      t([[1, 1, 1, 1]], [1, 1, 1, 1]),
    ],
    solution: {
      python: `class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        out, left = [], 1
        for n in nums:
            out.append(left)
            left *= n
        right = 1
        for i in range(len(nums) - 1, -1, -1):
            out[i] *= right
            right *= nums[i]
        return out`,
      cpp: `class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> out(n, 1);
        for (int i = 1; i < n; i++) out[i] = out[i - 1] * nums[i - 1];
        int right = 1;
        for (int i = n - 1; i >= 0; i--) {
            out[i] *= right;
            right *= nums[i];
        }
        return out;
    }
};`,
      java: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length, right = 1;
        int[] out = new int[n];
        out[0] = 1;
        for (int i = 1; i < n; i++) out[i] = out[i - 1] * nums[i - 1];
        for (int i = n - 1; i >= 0; i--) {
            out[i] *= right;
            right *= nums[i];
        }
        return out;
    }
}`,
    },
  },
  {
    slug: "group-anagrams",
    title: "Group Anagrams",
    level: "Medium",
    topic: "Hashing",
    statement: "Put words that are rearrangements of each other into the same group. Return the groups.",
    notes: [
      "Groups, and the words inside them, can be in any order.",
      "Words are lowercase letters and may be empty.",
    ],
    hint: "What could you work out from a word that is the same for all of its rearrangements?",
    approach:
      "Use the sorted letters of each word as the key in a map, and add the word to that key's group. O(n × k log k) for n words of length k.",
    fn: "groupAnagrams",
    params: [["words", "string[]"]],
    returns: "string[][]",
    order: "any-deep",
    tests: [
      t([["tea", "bat", "eat", "tab", "sun"]], [["tea", "eat"], ["bat", "tab"], ["sun"]]),
      t([["a"]], [["a"]]),
      t([[""]], [[""]]),
      t([["", ""]], [["", ""]]),
      t(
        [["ab", "ba", "abb", "bab"]],
        [
          ["ab", "ba"],
          ["abb", "bab"],
        ],
      ),
      t([["x", "y", "z"]], [["x"], ["y"], ["z"]]),
      t(
        [["dusty", "study", "night", "thing", "dusty"]],
        [
          ["dusty", "study", "dusty"],
          ["night", "thing"],
        ],
      ),
    ],
    solution: {
      python: `class Solution:
    def groupAnagrams(self, words: List[str]) -> List[List[str]]:
        groups = defaultdict(list)
        for w in words:
            groups["".join(sorted(w))].append(w)
        return list(groups.values())`,
      cpp: `class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& words) {
        unordered_map<string, vector<string>> groups;
        for (auto& w : words) {
            string key = w;
            sort(key.begin(), key.end());
            groups[key].push_back(w);
        }
        vector<vector<string>> out;
        for (auto& [key, group] : groups) out.push_back(group);
        return out;
    }
};`,
      java: `class Solution {
    public List<List<String>> groupAnagrams(String[] words) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String w : words) {
            char[] letters = w.toCharArray();
            Arrays.sort(letters);
            groups.computeIfAbsent(new String(letters), k -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(groups.values());
    }
}`,
    },
  },
  {
    slug: "container-with-most-water",
    title: "Container With Most Water",
    level: "Medium",
    topic: "Two Pointers",
    statement:
      "Each number is the height of a wall, and walls stand 1 apart. Choose two walls to hold water between them. Return the most water they can hold: the distance between them times the shorter one.",
    notes: ["Walls in between don't get in the way."],
    hint: "Start with the widest pair. Which of the two walls is worth giving up?",
    approach:
      "Start at both ends. The shorter wall limits the water, so moving the taller one can never help. Move the shorter one inwards and keep the best. O(n) time.",
    fn: "maxArea",
    params: [["height", "int[]"]],
    returns: "int",
    tests: [
      t([[2, 7, 4, 6, 3]], 12),
      t([[1, 1]], 1),
      t([[1, 8, 6, 2, 5, 4, 8, 3, 7]], 49),
      t([[4, 3, 2, 1, 4]], 16),
      t([[1, 2, 1]], 2),
      t([[0, 5, 0]], 0),
      t([[1, 2, 4, 3]], 4),
      t([Array.from({ length: 5000 }, () => 3)], 14997),
    ],
    solution: {
      python: `class Solution:
    def maxArea(self, height: List[int]) -> int:
        left, right, best = 0, len(height) - 1, 0
        while left < right:
            best = max(best, (right - left) * min(height[left], height[right]))
            if height[left] < height[right]:
                left += 1
            else:
                right -= 1
        return best`,
      cpp: `class Solution {
public:
    int maxArea(vector<int>& height) {
        int left = 0, right = (int)height.size() - 1, best = 0;
        while (left < right) {
            best = max(best, (right - left) * min(height[left], height[right]));
            if (height[left] < height[right]) left++;
            else right--;
        }
        return best;
    }
};`,
      java: `class Solution {
    public int maxArea(int[] height) {
        int left = 0, right = height.length - 1, best = 0;
        while (left < right) {
            best = Math.max(best, (right - left) * Math.min(height[left], height[right]));
            if (height[left] < height[right]) left++;
            else right--;
        }
        return best;
    }
}`,
    },
  },
  {
    slug: "search-in-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    level: "Medium",
    topic: "Binary Search",
    statement:
      "A sorted list with no repeats was cut at some point and the two parts swapped, so [1,2,3,4] might become [3,4,1,2]. Return the position of the target, or -1 if it isn't there.",
    notes: ["Aim for O(log n).", "The list may not have been cut at all."],
    hint: "Cut the list in the middle. At least one half is still in order, and you can tell which.",
    approach:
      "Binary search. One half around the middle is always sorted. If the target lies within that half's range, go there; otherwise go to the other half. O(log n) time.",
    fn: "search",
    params: [
      ["nums", "int[]"],
      ["target", "int"],
    ],
    returns: "int",
    tests: [
      t([[6, 8, 9, 1, 3], 1], 3),
      t([[4, 5, 0, 2], 3], -1),
      t([[1], 1], 0),
      t([[1], 0], -1),
      t([[3, 1], 1], 1),
      t([[1, 3, 5], 5], 2),
      t([[4, 5, 6, 7, 0, 1, 2], 0], 4),
      t([[5, 1, 3], 5], 0),
      t([[7, 8, 1, 2, 3, 4, 5, 6], 2], 3),
    ],
    solution: {
      python: `class Solution:
    def search(self, nums: List[int], target: int) -> int:
        left, right = 0, len(nums) - 1
        while left <= right:
            mid = (left + right) // 2
            if nums[mid] == target:
                return mid
            if nums[left] <= nums[mid]:
                if nums[left] <= target < nums[mid]:
                    right = mid - 1
                else:
                    left = mid + 1
            elif nums[mid] < target <= nums[right]:
                left = mid + 1
            else:
                right = mid - 1
        return -1`,
      cpp: `class Solution {
public:
    int search(vector<int>& nums, int target) {
        int left = 0, right = (int)nums.size() - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) return mid;
            if (nums[left] <= nums[mid]) {
                if (nums[left] <= target && target < nums[mid]) right = mid - 1;
                else left = mid + 1;
            } else if (nums[mid] < target && target <= nums[right]) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }
};`,
      java: `class Solution {
    public int search(int[] nums, int target) {
        int left = 0, right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) return mid;
            if (nums[left] <= nums[mid]) {
                if (nums[left] <= target && target < nums[mid]) right = mid - 1;
                else left = mid + 1;
            } else if (nums[mid] < target && target <= nums[right]) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }
}`,
    },
  },
  {
    slug: "binary-tree-level-order-traversal",
    title: "Binary Tree Level Order Traversal",
    level: "Medium",
    topic: "Trees",
    statement:
      "Return the values of a binary tree one level at a time, top to bottom, each level read from left to right.",
    notes: [
      "An empty tree gives an empty list.",
      "Trees are shown level by level, with null where a child is missing.",
    ],
    hint: "Use a queue. How do you know where one level ends and the next begins?",
    approach:
      "BFS with a queue. The queue's size at the start of a round is exactly one level, so take that many nodes and add their children. O(n) time and space.",
    fn: "levelOrder",
    params: [["root", "tree"]],
    returns: "int[][]",
    tests: [
      t([[4, 2, 7, null, null, 6, 9]], [[4], [2, 7], [6, 9]]),
      t([[]], []),
      t([[1]], [[1]]),
      t([[1, 2, null, 3]], [[1], [2], [3]]),
      t([[1, 2, 3, 4, null, null, 5]], [[1], [2, 3], [4, 5]]),
      t([[0, -1, -2, 7, 7, 7, 7]], [[0], [-1, -2], [7, 7, 7, 7]]),
    ],
    solution: {
      python: `class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        levels, row = [], [root] if root else []
        while row:
            levels.append([n.val for n in row])
            row = [kid for n in row for kid in (n.left, n.right) if kid]
        return levels`,
      cpp: `class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> levels;
        queue<TreeNode*> q;
        if (root) q.push(root);
        while (!q.empty()) {
            levels.emplace_back();
            for (int left = q.size(); left > 0; left--) {
                TreeNode* n = q.front();
                q.pop();
                levels.back().push_back(n->val);
                if (n->left) q.push(n->left);
                if (n->right) q.push(n->right);
            }
        }
        return levels;
    }
};`,
      java: `class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> levels = new ArrayList<>();
        Deque<TreeNode> q = new ArrayDeque<>();
        if (root != null) q.add(root);
        while (!q.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int left = q.size(); left > 0; left--) {
                TreeNode n = q.poll();
                level.add(n.val);
                if (n.left != null) q.add(n.left);
                if (n.right != null) q.add(n.right);
            }
            levels.add(level);
        }
        return levels;
    }
}`,
    },
  },
  {
    slug: "course-schedule",
    title: "Course Schedule",
    level: "Medium",
    topic: "Graphs",
    statement:
      "There are numCourses courses, numbered from 0. Each pair [a, b] means you must finish b before you can take a. Return true if there is an order that lets you finish them all.",
    notes: ["The list of pairs may be empty."],
    hint: "It only fails when courses wait on each other in a circle. Which courses can you take right now?",
    approach:
      "Count how many courses each one waits on. Take those waiting on nothing, and reduce the count of whatever depends on them. If you can take them all there is no circle. O(courses + pairs).",
    fn: "canFinish",
    params: [
      ["numCourses", "int"],
      ["prerequisites", "int[][]"],
    ],
    returns: "bool",
    tests: [
      t(
        [
          3,
          [
            [1, 0],
            [2, 1],
          ],
        ],
        true,
      ),
      t(
        [
          2,
          [
            [1, 0],
            [0, 1],
          ],
        ],
        false,
      ),
      t([1, []], true),
      t(
        [
          4,
          [
            [1, 0],
            [2, 0],
            [3, 1],
            [3, 2],
          ],
        ],
        true,
      ),
      t(
        [
          4,
          [
            [1, 0],
            [2, 1],
            [3, 2],
            [1, 3],
          ],
        ],
        false,
      ),
      t([5, []], true),
      t(
        [
          5,
          [
            [0, 1],
            [2, 3],
            [3, 4],
            [4, 2],
          ],
        ],
        false,
      ),
      t([1000, Array.from({ length: 999 }, (_, i) => [i + 1, i])], true),
    ],
    solution: {
      python: `class Solution:
    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:
        waits, opens = [0] * numCourses, defaultdict(list)
        for course, before in prerequisites:
            waits[course] += 1
            opens[before].append(course)
        ready = [c for c in range(numCourses) if waits[c] == 0]
        done = 0
        while ready:
            done += 1
            for c in opens[ready.pop()]:
                waits[c] -= 1
                if waits[c] == 0:
                    ready.append(c)
        return done == numCourses`,
      cpp: `class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        vector<int> waits(numCourses, 0);
        vector<vector<int>> opens(numCourses);
        for (auto& p : prerequisites) {
            waits[p[0]]++;
            opens[p[1]].push_back(p[0]);
        }
        queue<int> ready;
        for (int c = 0; c < numCourses; c++) if (!waits[c]) ready.push(c);
        int done = 0;
        while (!ready.empty()) {
            int now = ready.front();
            ready.pop();
            done++;
            for (int c : opens[now]) if (--waits[c] == 0) ready.push(c);
        }
        return done == numCourses;
    }
};`,
      java: `class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        int[] waits = new int[numCourses];
        List<List<Integer>> opens = new ArrayList<>();
        for (int c = 0; c < numCourses; c++) opens.add(new ArrayList<>());
        for (int[] p : prerequisites) {
            waits[p[0]]++;
            opens.get(p[1]).add(p[0]);
        }
        Deque<Integer> ready = new ArrayDeque<>();
        for (int c = 0; c < numCourses; c++) if (waits[c] == 0) ready.add(c);
        int done = 0;
        while (!ready.isEmpty()) {
            done++;
            for (int c : opens.get(ready.poll())) if (--waits[c] == 0) ready.add(c);
        }
        return done == numCourses;
    }
}`,
    },
  },
  {
    slug: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    level: "Medium",
    topic: "Heap",
    statement: "Return the k numbers that appear most often in the list.",
    notes: ["Any order is fine.", "There is always one clear answer, with no tie for last place."],
    hint: "Count first. Then you only need the top k counts, not a full sort.",
    approach:
      "Count with a map, then keep a heap of size k by count, which is O(n log k). Placing numbers into buckets by their count gets it down to O(n).",
    fn: "topKFrequent",
    params: [
      ["nums", "int[]"],
      ["k", "int"],
    ],
    returns: "int[]",
    order: "any",
    tests: [
      t([[4, 4, 4, 6, 6, 2], 2], [4, 6]),
      t([[9], 1], [9]),
      t([[1, 2], 2], [1, 2]),
      t([[-1, -1, -2, -2, -2, 3], 1], [-2]),
      t([[5, 5, 1, 1, 1, 2, 2, 2, 2], 2], [1, 2]),
      t([[3, 0, 1, 0], 1], [0]),
      t([[7, 7, 8, 8, 9, 9, 9, 10], 3], [7, 8, 9]),
    ],
    solution: {
      python: `class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        return [n for n, _ in Counter(nums).most_common(k)]`,
      cpp: `class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> count;
        for (int n : nums) count[n]++;
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
        for (auto& [n, c] : count) {
            heap.push({c, n});
            if ((int)heap.size() > k) heap.pop();
        }
        vector<int> out;
        for (; !heap.empty(); heap.pop()) out.push_back(heap.top().second);
        return out;
    }
};`,
      java: `class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int n : nums) count.merge(n, 1, Integer::sum);
        PriorityQueue<Integer> heap = new PriorityQueue<>((a, b) -> count.get(a) - count.get(b));
        for (int n : count.keySet()) {
            heap.add(n);
            if (heap.size() > k) heap.poll();
        }
        return heap.stream().mapToInt(Integer::intValue).toArray();
    }
}`,
    },
  },
  {
    slug: "subarray-sum-equals-k",
    title: "Subarray Sum Equals K",
    level: "Medium",
    topic: "Hashing",
    statement: "Count how many unbroken stretches of the list add up to exactly k.",
    notes: ["Numbers may be negative, so a sliding window won't work."],
    hint: "A stretch's sum is one running total minus an earlier one. Which earlier total are you looking for?",
    approach:
      "Keep a running total and a map of how often each total has appeared. At each step add how many earlier totals equal total minus k. Start the map with one 0. O(n) time.",
    fn: "subarraySum",
    params: [
      ["nums", "int[]"],
      ["k", "int"],
    ],
    returns: "int",
    tests: [
      t([[2, 1, 3, -1, 1], 3], 4),
      t([[1, 1, 1], 2], 2),
      t([[1], 0], 0),
      t([[0, 0], 0], 3),
      t([[1, -1, 0], 0], 3),
      t([[-1, -1, 1], 0], 1),
      t([[3, 4, 7, 2, -3, 1, 4, 2], 7], 4),
      t([Array.from({ length: 5000 }, () => 1), 5000], 1),
    ],
    solution: {
      python: `class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        seen = defaultdict(int, {0: 1})
        total = found = 0
        for n in nums:
            total += n
            found += seen[total - k]
            seen[total] += 1
        return found`,
      cpp: `class Solution {
public:
    int subarraySum(vector<int>& nums, int k) {
        unordered_map<int, int> seen{{0, 1}};
        int total = 0, found = 0;
        for (int n : nums) {
            total += n;
            auto it = seen.find(total - k);
            if (it != seen.end()) found += it->second;
            seen[total]++;
        }
        return found;
    }
};`,
      java: `class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> seen = new HashMap<>();
        seen.put(0, 1);
        int total = 0, found = 0;
        for (int n : nums) {
            total += n;
            found += seen.getOrDefault(total - k, 0);
            seen.merge(total, 1, Integer::sum);
        }
        return found;
    }
}`,
    },
  },
  {
    slug: "kth-largest-element-in-an-array",
    title: "Kth Largest Element in an Array",
    level: "Medium",
    topic: "Heap",
    statement: "Return the kth largest number in the list, counting repeats. With k = 1 that is the largest.",
    notes: ["k is never more than the length of the list."],
    hint: "You only ever need the k biggest numbers seen so far. Which of those do you compare against?",
    approach:
      "Keep a min-heap of the k largest numbers. Its top is the answer. O(n log k) time. Quickselect averages O(n) and is a good follow-up to mention.",
    fn: "findKthLargest",
    params: [
      ["nums", "int[]"],
      ["k", "int"],
    ],
    returns: "int",
    tests: [
      t([[7, 2, 9, 4], 2], 7),
      t([[5, 5, 3], 2], 5),
      t([[1], 1], 1),
      t([[3, 2, 1], 3], 1),
      t([[-1, -5, -2], 1], -1),
      t([[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], 4),
      t([Array.from({ length: 5000 }, (_, i) => i), 1], 4999),
    ],
    solution: {
      python: `class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        top = []
        for n in nums:
            heappush(top, n)
            if len(top) > k:
                heappop(top)
        return top[0]`,
      cpp: `class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        priority_queue<int, vector<int>, greater<int>> top;
        for (int n : nums) {
            top.push(n);
            if ((int)top.size() > k) top.pop();
        }
        return top.top();
    }
};`,
      java: `class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> top = new PriorityQueue<>();
        for (int n : nums) {
            top.add(n);
            if (top.size() > k) top.poll();
        }
        return top.peek();
    }
}`,
    },
  },
  {
    slug: "house-robber",
    title: "House Robber",
    level: "Medium",
    topic: "Dynamic Programming",
    statement:
      "Each number is the money in one house on a street. You can take from any houses you like, but never from two next to each other. Return the most you can collect.",
    notes: ["Amounts are never negative."],
    hint: "At each house there are two choices: take it and skip the last one, or leave it.",
    approach:
      "The best up to this house is the larger of the best without it, and this amount plus the best from two houses back. Two variables are enough. O(n) time, O(1) space.",
    fn: "rob",
    params: [["nums", "int[]"]],
    returns: "int",
    tests: [
      t([[3, 8, 4, 1, 9]], 17),
      t([[5, 1, 1, 5]], 10),
      t([[4]], 4),
      t([[2, 1]], 2),
      t([[0, 0, 0]], 0),
      t([[2, 7, 9, 3, 1]], 12),
      t([[1, 3, 1, 3, 100]], 103),
      t([Array.from({ length: 100 }, () => 2)], 100),
    ],
    solution: {
      python: `class Solution:
    def rob(self, nums: List[int]) -> int:
        before, best = 0, 0
        for n in nums:
            before, best = best, max(best, before + n)
        return best`,
      cpp: `class Solution {
public:
    int rob(vector<int>& nums) {
        int before = 0, best = 0;
        for (int n : nums) {
            int next = max(best, before + n);
            before = best;
            best = next;
        }
        return best;
    }
};`,
      java: `class Solution {
    public int rob(int[] nums) {
        int before = 0, best = 0;
        for (int n : nums) {
            int next = Math.max(best, before + n);
            before = best;
            best = next;
        }
        return best;
    }
}`,
    },
  },
  {
    slug: "word-break",
    title: "Word Break",
    level: "Medium",
    topic: "Dynamic Programming",
    statement:
      "Return true if the text can be split completely into words from the list. A word may be used more than once.",
    notes: ["Every letter of the text must be used."],
    hint: "If the text up to position j can be split, and the piece from j to i is a word, what do you know about position i?",
    approach:
      "Mark position 0 as reachable. Position i is reachable if some reachable j comes before it and the piece between them is a word. O(n²) checks. Trying every split without remembering blows up.",
    fn: "wordBreak",
    params: [
      ["s", "string"],
      ["words", "string[]"],
    ],
    returns: "bool",
    tests: [
      t(["dailyplan", ["daily", "plan"]], true),
      t(["catsandog", ["cats", "dog", "sand", "and", "cat"]], false),
      t(["applepenapple", ["apple", "pen"]], true),
      t(["a", ["b"]], false),
      t(["aaaaaaa", ["aaaa", "aaa"]], true),
      t(["cars", ["car", "ca", "rs"]], true),
      t(["a".repeat(120) + "b", ["a", "aa", "aaa", "aaaa"]], false),
    ],
    solution: {
      python: `class Solution:
    def wordBreak(self, s: str, words: List[str]) -> bool:
        known = set(words)
        reach = [True] + [False] * len(s)
        for i in range(1, len(s) + 1):
            reach[i] = any(reach[j] and s[j:i] in known for j in range(i))
        return reach[-1]`,
      cpp: `class Solution {
public:
    bool wordBreak(string s, vector<string>& words) {
        unordered_set<string> known(words.begin(), words.end());
        vector<bool> reach(s.size() + 1, false);
        reach[0] = true;
        for (size_t i = 1; i <= s.size(); i++)
            for (size_t j = 0; j < i && !reach[i]; j++)
                if (reach[j] && known.count(s.substr(j, i - j))) reach[i] = true;
        return reach[s.size()];
    }
};`,
      java: `class Solution {
    public boolean wordBreak(String s, String[] words) {
        Set<String> known = new HashSet<>(Arrays.asList(words));
        boolean[] reach = new boolean[s.length() + 1];
        reach[0] = true;
        for (int i = 1; i <= s.length(); i++)
            for (int j = 0; j < i && !reach[i]; j++)
                if (reach[j] && known.contains(s.substring(j, i))) reach[i] = true;
        return reach[s.length()];
    }
}`,
    },
  },
  {
    slug: "longest-increasing-subsequence",
    title: "Longest Increasing Subsequence",
    level: "Medium",
    topic: "Dynamic Programming",
    statement:
      "Pick numbers from the list in the order they appear, skipping any you like, so that each is larger than the one before. Return the most numbers you can pick.",
    notes: ["Equal numbers don't count as increasing."],
    hint: "For each number, what is the longest run that could end exactly there?",
    approach:
      "The simple way: for each number, extend the best run ending at any smaller number before it, O(n²). Faster: keep the smallest possible last number for each length and binary search it, O(n log n).",
    fn: "lengthOfLIS",
    params: [["nums", "int[]"]],
    returns: "int",
    tests: [
      t([[4, 1, 6, 2, 9, 5]], 3),
      t([[7, 7, 7]], 1),
      t([[1]], 1),
      t([[10, 9, 2, 5, 3, 7, 101, 18]], 4),
      t([[0, 1, 0, 3, 2, 3]], 4),
      t([[5, 4, 3, 2]], 1),
      t([[-2, -1, 0]], 3),
      t([Array.from({ length: 1500 }, (_, i) => i)], 1500),
    ],
    solution: {
      python: `class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        tails = []
        for n in nums:
            i = bisect_left(tails, n)
            if i == len(tails):
                tails.append(n)
            else:
                tails[i] = n
        return len(tails)`,
      cpp: `class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        vector<int> tails;
        for (int n : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), n);
            if (it == tails.end()) tails.push_back(n);
            else *it = n;
        }
        return tails.size();
    }
};`,
      java: `class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;
        for (int n : nums) {
            int i = Arrays.binarySearch(tails, 0, size, n);
            if (i < 0) i = -(i + 1);
            tails[i] = n;
            if (i == size) size++;
        }
        return size;
    }
}`,
    },
  },
  {
    slug: "daily-temperatures",
    title: "Daily Temperatures",
    level: "Medium",
    topic: "Stack",
    statement:
      "Each number is one day's temperature. For every day, return how many days you wait until a warmer one, or 0 if none comes.",
    notes: ["The answer has one number per day."],
    hint: "Days still waiting for a warmer one form a pile. When a warm day arrives, which of them does it settle?",
    approach:
      "Keep a stack of days still waiting. Each new day pops every cooler day off the top and records the gap. Every day goes on and off once, so O(n).",
    fn: "dailyTemperatures",
    params: [["temperatures", "int[]"]],
    returns: "int[]",
    tests: [
      t([[30, 28, 27, 29, 33]], [4, 2, 1, 1, 0]),
      t([[50, 40, 30]], [0, 0, 0]),
      t([[45]], [0]),
      t([[30, 40, 50, 60]], [1, 1, 1, 0]),
      t([[30, 30, 31]], [2, 1, 0]),
      t([[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0]),
      t([[60, 60, 60]], [0, 0, 0]),
    ],
    solution: {
      python: `class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        wait, open_days = [0] * len(temperatures), []
        for day, temp in enumerate(temperatures):
            while open_days and temperatures[open_days[-1]] < temp:
                earlier = open_days.pop()
                wait[earlier] = day - earlier
            open_days.append(day)
        return wait`,
      cpp: `class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        vector<int> wait(temperatures.size(), 0);
        stack<int> open;
        for (int day = 0; day < (int)temperatures.size(); day++) {
            while (!open.empty() && temperatures[open.top()] < temperatures[day]) {
                wait[open.top()] = day - open.top();
                open.pop();
            }
            open.push(day);
        }
        return wait;
    }
};`,
      java: `class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int[] wait = new int[temperatures.length];
        Deque<Integer> open = new ArrayDeque<>();
        for (int day = 0; day < temperatures.length; day++) {
            while (!open.isEmpty() && temperatures[open.peek()] < temperatures[day]) {
                int earlier = open.pop();
                wait[earlier] = day - earlier;
            }
            open.push(day);
        }
        return wait;
    }
}`,
    },
  },
];
