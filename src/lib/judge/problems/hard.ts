import type { CodeProblem } from "../types";
import { t } from "./case";

export const HARD: CodeProblem[] = [
  {
    slug: "trapping-rain-water",
    title: "Trapping Rain Water",
    level: "Hard",
    topic: "Two Pointers",
    statement:
      "Each number is the height of a bar, and bars are 1 wide and side by side. After heavy rain, water sits in the dips between them. Return how many units of water are held.",
    notes: ["Water runs off both ends."],
    hint: "The water above one bar depends only on the tallest bar to its left and the tallest to its right.",
    approach:
      "Walk in from both ends, tracking the tallest bar seen on each side. The side with the smaller maximum is settled: it holds that maximum minus its own height. O(n) time, O(1) space.",
    fn: "trap",
    params: [["height", "int[]"]],
    returns: "int",
    tests: [
      t([[3, 0, 2, 1, 4]], 6),
      t([[1, 2, 3]], 0),
      t([[5]], 0),
      t([[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], 6),
      t([[4, 2, 0, 3, 2, 5]], 9),
      t([[2, 0, 2]], 2),
      t([[5, 4, 1, 2]], 1),
      t([[3, 3, 3]], 0),
    ],
    solution: {
      python: `class Solution:
    def trap(self, height: List[int]) -> int:
        left, right = 0, len(height) - 1
        tall_left = tall_right = water = 0
        while left < right:
            if height[left] < height[right]:
                tall_left = max(tall_left, height[left])
                water += tall_left - height[left]
                left += 1
            else:
                tall_right = max(tall_right, height[right])
                water += tall_right - height[right]
                right -= 1
        return water`,
      cpp: `class Solution {
public:
    int trap(vector<int>& height) {
        int left = 0, right = (int)height.size() - 1, tallLeft = 0, tallRight = 0, water = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                tallLeft = max(tallLeft, height[left]);
                water += tallLeft - height[left++];
            } else {
                tallRight = max(tallRight, height[right]);
                water += tallRight - height[right--];
            }
        }
        return water;
    }
};`,
      java: `class Solution {
    public int trap(int[] height) {
        int left = 0, right = height.length - 1, tallLeft = 0, tallRight = 0, water = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                tallLeft = Math.max(tallLeft, height[left]);
                water += tallLeft - height[left++];
            } else {
                tallRight = Math.max(tallRight, height[right]);
                water += tallRight - height[right--];
            }
        }
        return water;
    }
}`,
    },
  },
  {
    slug: "sliding-window-maximum",
    title: "Sliding Window Maximum",
    level: "Hard",
    topic: "Sliding Window",
    statement:
      "A window k numbers wide slides along the list one step at a time. Return the largest number inside it at each position.",
    notes: ["k is at least 1 and never more than the length of the list."],
    hint: "Once a bigger number enters the window, can a smaller one before it ever be the answer again?",
    approach:
      "Keep a queue of positions whose numbers go down. Drop smaller numbers from the back as a new one arrives, and drop the front once it leaves the window. The front is the maximum. O(n) time.",
    fn: "maxSlidingWindow",
    params: [
      ["nums", "int[]"],
      ["k", "int"],
    ],
    returns: "int[]",
    tests: [
      t([[4, 2, 7, 1, 5], 3], [7, 7, 7]),
      t([[9, 8, 3], 2], [9, 8]),
      t([[1], 1], [1]),
      t([[1, 3, -1, -3, 5, 3, 6, 7], 3], [3, 3, 5, 5, 6, 7]),
      t([[1, -1], 1], [1, -1]),
      t([[4, 4, 4], 2], [4, 4]),
      t([[2, 5, 1], 3], [5]),
      t([[7, 6, 5, 4, 3], 2], [7, 6, 5, 4]),
    ],
    solution: {
      python: `class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        q, out = deque(), []
        for i, n in enumerate(nums):
            while q and nums[q[-1]] <= n:
                q.pop()
            q.append(i)
            if q[0] <= i - k:
                q.popleft()
            if i >= k - 1:
                out.append(nums[q[0]])
        return out`,
      cpp: `class Solution {
public:
    vector<int> maxSlidingWindow(vector<int>& nums, int k) {
        deque<int> q;
        vector<int> out;
        for (int i = 0; i < (int)nums.size(); i++) {
            while (!q.empty() && nums[q.back()] <= nums[i]) q.pop_back();
            q.push_back(i);
            if (q.front() <= i - k) q.pop_front();
            if (i >= k - 1) out.push_back(nums[q.front()]);
        }
        return out;
    }
};`,
      java: `class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        Deque<Integer> q = new ArrayDeque<>();
        int[] out = new int[nums.length - k + 1];
        for (int i = 0; i < nums.length; i++) {
            while (!q.isEmpty() && nums[q.peekLast()] <= nums[i]) q.pollLast();
            q.addLast(i);
            if (q.peekFirst() <= i - k) q.pollFirst();
            if (i >= k - 1) out[i - k + 1] = nums[q.peekFirst()];
        }
        return out;
    }
}`,
    },
  },
  {
    slug: "minimum-window-substring",
    title: "Minimum Window Substring",
    level: "Hard",
    topic: "Sliding Window",
    statement:
      "Return the shortest unbroken piece of s that contains every letter of t, including repeats. Return an empty string if there isn't one.",
    notes: ["Upper and lower case are different letters.", "There is never a tie for shortest."],
    hint: "Grow the window until it has everything, then shrink it from the left while it still does.",
    approach:
      "Count what t needs. Extend the right edge and count how many letters are still missing. When none are, pull in the left edge and record the shortest window. O(m + n) time.",
    fn: "minWindow",
    params: [
      ["s", "string"],
      ["t", "string"],
    ],
    returns: "string",
    tests: [
      t(["xaybzcab", "abc"], "cab"),
      t(["hello", "z"], ""),
      t(["ADOBECODEBANC", "ABC"], "BANC"),
      t(["a", "a"], "a"),
      t(["a", "aa"], ""),
      t(["abbbac", "aac"], "abbbac"),
      t(["aAbB", "AB"], "AbB"),
      t(["bba", "ab"], "ba"),
    ],
    solution: {
      python: `class Solution:
    def minWindow(self, s: str, t: str) -> str:
        need, missing = Counter(t), len(t)
        left, best = 0, ""
        for right, c in enumerate(s):
            missing -= need[c] > 0
            need[c] -= 1
            while missing == 0:
                if not best or right - left + 1 < len(best):
                    best = s[left:right + 1]
                need[s[left]] += 1
                missing += need[s[left]] > 0
                left += 1
        return best`,
      cpp: `class Solution {
public:
    string minWindow(string s, string t) {
        int need[128] = {}, missing = t.size(), left = 0, start = 0, size = INT_MAX;
        for (char c : t) need[(int)c]++;
        for (int right = 0; right < (int)s.size(); right++) {
            if (need[(int)s[right]]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < size) { size = right - left + 1; start = left; }
                if (++need[(int)s[left++]] > 0) missing++;
            }
        }
        return size == INT_MAX ? "" : s.substr(start, size);
    }
};`,
      java: `class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;
        int missing = t.length(), left = 0, start = 0, size = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            if (need[s.charAt(right)]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < size) { size = right - left + 1; start = left; }
                if (++need[s.charAt(left++)] > 0) missing++;
            }
        }
        return size == Integer.MAX_VALUE ? "" : s.substring(start, start + size);
    }
}`,
    },
  },
  {
    slug: "edit-distance",
    title: "Edit Distance",
    level: "Hard",
    topic: "Dynamic Programming",
    statement:
      "Turn the first word into the second. One step can add a letter, remove a letter, or change a letter into another. Return the fewest steps needed.",
    notes: ["Either word may be empty."],
    hint: "Compare the last letters. If they match you can ignore both. If not, there are three things you could do.",
    approach:
      "Fill a grid where each cell is the cost for the first i and first j letters. If the letters match, copy the diagonal. Otherwise take 1 plus the smallest of its three neighbours. O(m × n) time.",
    fn: "minDistance",
    params: [
      ["word1", "string"],
      ["word2", "string"],
    ],
    returns: "int",
    tests: [
      t(["cart", "care"], 1),
      t(["horse", "ros"], 3),
      t(["", "abc"], 3),
      t(["", ""], 0),
      t(["same", "same"], 0),
      t(["intention", "execution"], 5),
      t(["ab", "ba"], 2),
      t(["a".repeat(200), "b".repeat(180)], 200),
    ],
    solution: {
      python: `class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        row = list(range(len(word2) + 1))
        for i, a in enumerate(word1, 1):
            above, row = row, [i]
            for j, b in enumerate(word2, 1):
                if a == b:
                    row.append(above[j - 1])
                else:
                    row.append(1 + min(above[j - 1], above[j], row[j - 1]))
        return row[-1]`,
      cpp: `class Solution {
public:
    int minDistance(string word1, string word2) {
        int m = word1.size(), n = word2.size();
        vector<vector<int>> cost(m + 1, vector<int>(n + 1));
        for (int i = 0; i <= m; i++)
            for (int j = 0; j <= n; j++) {
                if (!i || !j) cost[i][j] = i + j;
                else if (word1[i - 1] == word2[j - 1]) cost[i][j] = cost[i - 1][j - 1];
                else cost[i][j] = 1 + min({cost[i - 1][j - 1], cost[i - 1][j], cost[i][j - 1]});
            }
        return cost[m][n];
    }
};`,
      java: `class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[][] cost = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++)
            for (int j = 0; j <= n; j++) {
                if (i == 0 || j == 0) cost[i][j] = i + j;
                else if (word1.charAt(i - 1) == word2.charAt(j - 1)) cost[i][j] = cost[i - 1][j - 1];
                else cost[i][j] = 1 + Math.min(cost[i - 1][j - 1], Math.min(cost[i - 1][j], cost[i][j - 1]));
            }
        return cost[m][n];
    }
}`,
    },
  },
];
