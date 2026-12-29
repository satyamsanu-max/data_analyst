import type { CodeProblem } from "../types";
import { t } from "./case";

const range = (n: number, f: (i: number) => number = (i) => i) => Array.from({ length: n }, (_, i) => f(i));

export const EASY: CodeProblem[] = [
  {
    slug: "two-sum",
    title: "Two Sum",
    level: "Easy",
    topic: "Hashing",
    statement:
      "You get a list of whole numbers and a target. Exactly one pair of different positions holds two numbers that add up to the target. Return those two positions, counting from 0.",
    notes: ["The two positions can be in either order.", "You can't use the same position twice."],
    hint: "While you walk the list, what number would complete the pair? Remember every number you have passed and where it was.",
    approach:
      "Keep a map from number to position. For each number, look up target minus that number. If it is there, you have the pair. One pass, O(n) time and O(n) space.",
    fn: "twoSum",
    params: [
      ["nums", "int[]"],
      ["target", "int"],
    ],
    returns: "int[]",
    order: "any",
    tests: [
      t([[4, 9, 2, 6], 10], [0, 3]),
      t([[5, 5], 10], [0, 1]),
      t([[3, 2, 4], 6], [1, 2]),
      t([[-3, 8, 13, -7], 5], [0, 1]),
      t([[0, 6, 2, 0], 0], [0, 3]),
      t([[-1, -2, -3, -4, -5], -8], [2, 4]),
      t([[1000000, 7, -1000000, 20], 27], [1, 3]),
      t([range(4000), 7997], [3998, 3999]),
    ],
    solution: {
      python: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, n in enumerate(nums):
            if target - n in seen:
                return [seen[target - n], i]
            seen[n] = i`,
      cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < (int)nums.size(); i++) {
            auto it = seen.find(target - nums[i]);
            if (it != seen.end()) return {it->second, i};
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[]{j, i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
    },
  },
  {
    slug: "best-time-to-buy-and-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    level: "Easy",
    topic: "Arrays",
    statement:
      "Each number is a stock's price on one day, in order. You may buy once and sell once on a later day. Return the largest profit you can make, or 0 if no trade makes money.",
    notes: ["You must buy before you sell."],
    hint: "If you sell today, which earlier day should you have bought on?",
    approach:
      "Walk the prices once, keeping the lowest price so far. Selling today earns today's price minus that lowest price. Keep the best. O(n) time, O(1) space.",
    fn: "maxProfit",
    params: [["prices", "int[]"]],
    returns: "int",
    tests: [
      t([[8, 3, 6, 2, 9, 4]], 7),
      t([[9, 7, 4, 1]], 0),
      t([[5]], 0),
      t([[1, 2]], 1),
      t([[2, 9, 1, 5]], 7),
      t([[3, 3, 3]], 0),
      t([[2, 1, 2, 1, 0, 1, 2]], 2),
      t([range(5000)], 4999),
    ],
    solution: {
      python: `class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        lowest, best = prices[0], 0
        for p in prices:
            lowest = min(lowest, p)
            best = max(best, p - lowest)
        return best`,
      cpp: `class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int lowest = prices[0], best = 0;
        for (int p : prices) {
            lowest = min(lowest, p);
            best = max(best, p - lowest);
        }
        return best;
    }
};`,
      java: `class Solution {
    public int maxProfit(int[] prices) {
        int lowest = prices[0], best = 0;
        for (int p : prices) {
            lowest = Math.min(lowest, p);
            best = Math.max(best, p - lowest);
        }
        return best;
    }
}`,
    },
  },
  {
    slug: "contains-duplicate",
    title: "Contains Duplicate",
    level: "Easy",
    topic: "Hashing",
    statement:
      "Return true if any number appears more than once in the list, and false if they are all different.",
    notes: ["The list has at least one number."],
    hint: "What structure tells you straight away whether you have seen something before?",
    approach:
      "Add each number to a set. If it is already there, you found a repeat. O(n) time and space. Sorting first also works in O(n log n) with less memory.",
    fn: "containsDuplicate",
    params: [["nums", "int[]"]],
    returns: "bool",
    tests: [
      t([[4, 7, 1, 4]], true),
      t([[3, 8, 5]], false),
      t([[1]], false),
      t([[0, 0]], true),
      t([[-1, 1]], false),
      t([[9, 8, 7, 6, 5, 4, 3, 2, 1, 9]], true),
      t([range(5000)], false),
      t([[...range(5000), 4999]], true),
    ],
    solution: {
      python: `class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        return len(set(nums)) < len(nums)`,
      cpp: `class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int n : nums)
            if (!seen.insert(n).second) return true;
        return false;
    }
};`,
      java: `class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int n : nums)
            if (!seen.add(n)) return true;
        return false;
    }
}`,
    },
  },
  {
    slug: "valid-anagram",
    title: "Valid Anagram",
    level: "Easy",
    topic: "Hashing",
    statement:
      "Return true if the letters of one word can be rearranged to spell the other, using every letter once.",
    notes: ["Both words are lowercase letters a to z."],
    hint: "Rearranging never changes how many of each letter there are.",
    approach:
      "Count letters up for the first word and down for the second. They match when every count ends at zero. O(n) time, constant space for 26 letters.",
    fn: "isAnagram",
    params: [
      ["s", "string"],
      ["t", "string"],
    ],
    returns: "bool",
    tests: [
      t(["listen", "silent"], true),
      t(["apple", "papel"], true),
      t(["rat", "car"], false),
      t(["a", "ab"], false),
      t(["aab", "abb"], false),
      t(["z", "z"], true),
      t(["aacc", "ccac"], false),
      t(["conversation", "voicesranton"], true),
    ],
    solution: {
      python: `class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return Counter(s) == Counter(t)`,
      cpp: `class Solution {
public:
    bool isAnagram(string s, string t) {
        if (s.size() != t.size()) return false;
        int count[26] = {};
        for (char c : s) count[c - 'a']++;
        for (char c : t)
            if (--count[c - 'a'] < 0) return false;
        return true;
    }
};`,
      java: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] count = new int[26];
        for (char c : s.toCharArray()) count[c - 'a']++;
        for (char c : t.toCharArray())
            if (--count[c - 'a'] < 0) return false;
        return true;
    }
}`,
    },
  },
  {
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    level: "Easy",
    topic: "Stack",
    statement:
      "The text contains only the brackets ( ) [ ] { }. Return true if every opening bracket is closed by the same kind, in the right order.",
    notes: ["The text has at least one bracket."],
    hint: "A closing bracket must match the most recent one still open. Which structure gives you the most recent item first?",
    approach:
      "Push opening brackets on a stack. For a closing one, pop and check they match. At the end the stack must be empty. O(n) time and space.",
    fn: "isValid",
    params: [["s", "string"]],
    returns: "bool",
    tests: [
      t(["{[()]}"], true),
      t(["([)]"], false),
      t(["("], false),
      t(["]"], false),
      t(["()[]{}"], true),
      t(["(("], false),
      t(["(){}}{"], false),
      t(["(".repeat(1500) + ")".repeat(1500)], true),
    ],
    solution: {
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        pairs = {")": "(", "]": "[", "}": "{"}
        stack = []
        for c in s:
            if c not in pairs:
                stack.append(c)
            elif not stack or stack.pop() != pairs[c]:
                return False
        return not stack`,
      cpp: `class Solution {
public:
    bool isValid(string s) {
        unordered_map<char, char> pairs{{')', '('}, {']', '['}, {'}', '{'}};
        stack<char> open;
        for (char c : s) {
            if (!pairs.count(c)) { open.push(c); continue; }
            if (open.empty() || open.top() != pairs[c]) return false;
            open.pop();
        }
        return open.empty();
    }
};`,
      java: `class Solution {
    public boolean isValid(String s) {
        Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');
        Deque<Character> open = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (!pairs.containsKey(c)) { open.push(c); continue; }
            if (open.isEmpty() || !open.pop().equals(pairs.get(c))) return false;
        }
        return open.isEmpty();
    }
}`,
    },
  },
  {
    slug: "valid-palindrome",
    title: "Valid Palindrome",
    level: "Easy",
    topic: "Two Pointers",
    statement:
      "Return true if the text reads the same forwards and backwards. Ignore upper and lower case, and skip anything that isn't a letter or a digit.",
    notes: ["Text with no letters or digits counts as a palindrome."],
    hint: "Compare from both ends and move inwards, stepping over characters that don't count.",
    approach:
      "Put one pointer at each end, skip characters that aren't letters or digits, and compare in lowercase until they meet. O(n) time, O(1) space.",
    fn: "isPalindrome",
    params: [["s", "string"]],
    returns: "bool",
    tests: [
      t(["Never odd or even"], true),
      t(["Hello, world"], false),
      t([" "], true),
      t(["0P"], false),
      t(["Was it a car, or a cat I saw?"], true),
      t(["ab"], false),
      t([".,"], true),
      t(["1a2a1"], true),
    ],
    solution: {
      python: `class Solution:
    def isPalindrome(self, s: str) -> bool:
        left, right = 0, len(s) - 1
        while left < right:
            if not s[left].isalnum():
                left += 1
            elif not s[right].isalnum():
                right -= 1
            elif s[left].lower() != s[right].lower():
                return False
            else:
                left, right = left + 1, right - 1
        return True`,
      cpp: `class Solution {
public:
    bool isPalindrome(string s) {
        int left = 0, right = (int)s.size() - 1;
        while (left < right) {
            if (!isalnum(s[left])) left++;
            else if (!isalnum(s[right])) right--;
            else if (tolower(s[left++]) != tolower(s[right--])) return false;
        }
        return true;
    }
};`,
      java: `class Solution {
    public boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            char a = s.charAt(left), b = s.charAt(right);
            if (!Character.isLetterOrDigit(a)) left++;
            else if (!Character.isLetterOrDigit(b)) right--;
            else if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
            else { left++; right--; }
        }
        return true;
    }
}`,
    },
  },
  {
    slug: "binary-search",
    title: "Binary Search",
    level: "Easy",
    topic: "Binary Search",
    statement:
      "The list is sorted from smallest to largest with no repeats. Return the position of the target, counting from 0, or -1 if it isn't there.",
    notes: ["Aim for O(log n): don't look at every number."],
    hint: "Look at the middle. Which half can you throw away?",
    approach:
      "Keep a left and right edge. Compare the middle with the target and drop the half that can't contain it. Each step halves what is left, so O(log n) time.",
    fn: "search",
    params: [
      ["nums", "int[]"],
      ["target", "int"],
    ],
    returns: "int",
    tests: [
      t([[-4, 0, 3, 8, 11], 8], 3),
      t([[2, 5, 9], 4], -1),
      t([[7], 7], 0),
      t([[7], 1], -1),
      t([[1, 3], 3], 1),
      t([[1, 3], 1], 0),
      t([[1, 3, 5, 7], 9], -1),
      t([range(5000, (i) => i * 2), 9998], 4999),
    ],
    solution: {
      python: `class Solution:
    def search(self, nums: List[int], target: int) -> int:
        left, right = 0, len(nums) - 1
        while left <= right:
            mid = (left + right) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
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
            if (nums[mid] < target) left = mid + 1;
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
            if (nums[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }
}`,
    },
  },
  {
    slug: "reverse-linked-list",
    title: "Reverse Linked List",
    level: "Easy",
    topic: "Linked List",
    statement: "You get the first node of a linked list. Reverse the list and return its new first node.",
    notes: ["The list may be empty.", "Lists are shown as [1,2,3], first node on the left."],
    hint: "Before you point a node backwards, save where it used to point.",
    approach:
      "Walk the list with a previous pointer that starts empty. At each node, save next, point the node at previous, then move both along. O(n) time, O(1) space.",
    fn: "reverseList",
    params: [["head", "list"]],
    returns: "list",
    tests: [
      t([[1, 2, 3, 4]], [4, 3, 2, 1]),
      t([[]], []),
      t([[7]], [7]),
      t([[1, 2]], [2, 1]),
      t([[5, 5, 1]], [1, 5, 5]),
      t([[-1, 0, 1]], [1, 0, -1]),
      t(
        [range(2000)],
        range(2000, (i) => 1999 - i),
      ),
    ],
    solution: {
      python: `class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        while head:
            nxt = head.next
            head.next = prev
            prev, head = head, nxt
        return prev`,
      cpp: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        while (head) {
            ListNode* next = head->next;
            head->next = prev;
            prev = head;
            head = next;
        }
        return prev;
    }
};`,
      java: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        while (head != null) {
            ListNode next = head.next;
            head.next = prev;
            prev = head;
            head = next;
        }
        return prev;
    }
}`,
    },
  },
  {
    slug: "merge-two-sorted-lists",
    title: "Merge Two Sorted Lists",
    level: "Easy",
    topic: "Linked List",
    statement:
      "Two linked lists are each sorted from smallest to largest. Join them into one sorted list and return its first node.",
    notes: ["Either list may be empty."],
    hint: "A throwaway first node saves you from treating the start as a special case.",
    approach:
      "Start from a dummy node and keep attaching the smaller of the two front nodes. When one list runs out, attach the rest of the other. O(m + n) time, O(1) space.",
    fn: "mergeTwoLists",
    params: [
      ["list1", "list"],
      ["list2", "list"],
    ],
    returns: "list",
    tests: [
      t(
        [
          [1, 4, 6],
          [2, 4, 9],
        ],
        [1, 2, 4, 4, 6, 9],
      ),
      t([[], [3]], [3]),
      t([[], []], []),
      t([[5], []], [5]),
      t([[2], [1]], [1, 2]),
      t(
        [
          [-5, -1],
          [-3, 0, 8],
        ],
        [-5, -3, -1, 0, 8],
      ),
      t(
        [
          [1, 2, 3],
          [10, 11],
        ],
        [1, 2, 3, 10, 11],
      ),
    ],
    solution: {
      python: `class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = tail = ListNode()
        while list1 and list2:
            if list1.val <= list2.val:
                tail.next, list1 = list1, list1.next
            else:
                tail.next, list2 = list2, list2.next
            tail = tail.next
        tail.next = list1 or list2
        return dummy.next`,
      cpp: `class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy, *tail = &dummy;
        while (list1 && list2) {
            ListNode*& small = list1->val <= list2->val ? list1 : list2;
            tail->next = small;
            tail = small;
            small = small->next;
        }
        tail->next = list1 ? list1 : list2;
        return dummy.next;
    }
};`,
      java: `class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(), tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) { tail.next = list1; list1 = list1.next; }
            else { tail.next = list2; list2 = list2.next; }
            tail = tail.next;
        }
        tail.next = list1 != null ? list1 : list2;
        return dummy.next;
    }
}`,
    },
  },
  {
    slug: "maximum-depth-of-binary-tree",
    title: "Maximum Depth of Binary Tree",
    level: "Easy",
    topic: "Trees",
    statement:
      "Return how many levels a binary tree has: the number of nodes on the longest path from the root down to a leaf.",
    notes: [
      "An empty tree has depth 0.",
      "Trees are shown level by level, with null where a child is missing.",
    ],
    hint: "If you knew the depth of the left and right side, what would the answer be?",
    approach:
      "An empty tree is 0. Otherwise it is 1 plus the deeper of the two sides, found by recursion. O(n) time, and space equal to the height.",
    fn: "maxDepth",
    params: [["root", "tree"]],
    returns: "int",
    tests: [
      t([[4, 2, 7, null, null, 6, 9]], 3),
      t([[1, null, 2]], 2),
      t([[]], 0),
      t([[5]], 1),
      t([[1, 2, null, 3, null, 4]], 4),
      t([[1, 2, 3, 4, 5, 6, 7]], 3),
      t([[1, 2, 3, null, null, null, 4, 5]], 4),
    ],
    solution: {
      python: `class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))`,
      cpp: `class Solution {
public:
    int maxDepth(TreeNode* root) {
        if (!root) return 0;
        return 1 + max(maxDepth(root->left), maxDepth(root->right));
    }
};`,
      java: `class Solution {
    public int maxDepth(TreeNode root) {
        if (root == null) return 0;
        return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
    },
  },
  {
    slug: "invert-binary-tree",
    title: "Invert Binary Tree",
    level: "Easy",
    topic: "Trees",
    statement: "Mirror a binary tree: swap the left and right child of every node. Return the root.",
    notes: ["The tree may be empty.", "Trees are shown level by level, with null where a child is missing."],
    hint: "Swap the children of one node. What is left to do on each side?",
    approach:
      "Swap the two children, then do the same for each child by recursion. O(n) time, and space equal to the height.",
    fn: "invertTree",
    params: [["root", "tree"]],
    returns: "tree",
    tests: [
      t([[5, 3, 8, 1, 4]], [5, 8, 3, null, null, 4, 1]),
      t([[2, 1]], [2, null, 1]),
      t([[]], []),
      t([[9]], [9]),
      t([[1, 2, 3, 4, 5, 6, 7]], [1, 3, 2, 7, 6, 5, 4]),
      t([[1, null, 2, null, 3]], [1, 2, null, 3]),
    ],
    solution: {
      python: `class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if root:
            root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root`,
      cpp: `class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if (!root) return nullptr;
        swap(root->left, root->right);
        invertTree(root->left);
        invertTree(root->right);
        return root;
    }
};`,
      java: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode left = invertTree(root.left);
        root.left = invertTree(root.right);
        root.right = left;
        return root;
    }
}`,
    },
  },
  {
    slug: "climbing-stairs",
    title: "Climbing Stairs",
    level: "Easy",
    topic: "Dynamic Programming",
    statement:
      "A staircase has n steps. Each move takes you up 1 or 2 steps. Return how many different ways there are to reach the top.",
    notes: ["n is between 1 and 45."],
    hint: "Your last move was 1 step or 2. Where were you just before it?",
    approach:
      "Ways to reach step n = ways to reach n - 1 plus ways to reach n - 2. Keep just the last two values. O(n) time, O(1) space. Plain recursion repeats work and gets far too slow near 45.",
    fn: "climbStairs",
    params: [["n", "int"]],
    returns: "int",
    tests: [
      t([4], 5),
      t([2], 2),
      t([1], 1),
      t([3], 3),
      t([5], 8),
      t([10], 89),
      t([30], 1346269),
      t([45], 1836311903),
    ],
    solution: {
      python: `class Solution:
    def climbStairs(self, n: int) -> int:
        a, b = 1, 1
        for _ in range(n):
            a, b = b, a + b
        return a`,
      cpp: `class Solution {
public:
    int climbStairs(int n) {
        int a = 1, b = 1;
        for (int i = 1; i < n; i++) {
            int next = a + b;
            a = b;
            b = next;
        }
        return b;
    }
};`,
      java: `class Solution {
    public int climbStairs(int n) {
        int a = 1, b = 1;
        for (int i = 1; i < n; i++) {
            int next = a + b;
            a = b;
            b = next;
        }
        return b;
    }
}`,
    },
  },
  {
    slug: "maximum-subarray",
    title: "Maximum Subarray",
    level: "Easy",
    topic: "Arrays",
    statement:
      "Pick one unbroken stretch of the list, at least one number long, so that its sum is as large as possible. Return that sum.",
    notes: ["Numbers may be negative. If they all are, the answer is the largest one."],
    hint: "At each number, is it better to carry on the stretch you had, or start again here?",
    approach:
      "Kadane's method. The best stretch ending here is this number alone, or this number added to the best one ending just before. Track the largest seen. O(n) time, O(1) space.",
    fn: "maxSubArray",
    params: [["nums", "int[]"]],
    returns: "int",
    tests: [
      t([[3, -5, 4, -1, 6, -9]], 9),
      t([[-4, -2, -7]], -2),
      t([[1]], 1),
      t([[5, 4, -1, 7, 8]], 23),
      t([[-1, 2, -1]], 2),
      t([[2, -1, 2]], 3),
      t([[8, -19, 5, -4, 20]], 21),
      t([range(5000, () => 1)], 5000),
    ],
    solution: {
      python: `class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        here = best = nums[0]
        for n in nums[1:]:
            here = max(n, here + n)
            best = max(best, here)
        return best`,
      cpp: `class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int here = nums[0], best = nums[0];
        for (size_t i = 1; i < nums.size(); i++) {
            here = max(nums[i], here + nums[i]);
            best = max(best, here);
        }
        return best;
    }
};`,
      java: `class Solution {
    public int maxSubArray(int[] nums) {
        int here = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            here = Math.max(nums[i], here + nums[i]);
            best = Math.max(best, here);
        }
        return best;
    }
}`,
    },
  },
  {
    slug: "move-zeroes",
    title: "Move Zeroes",
    level: "Easy",
    topic: "Two Pointers",
    statement: "Move every 0 to the end of the list and keep the other numbers in their original order.",
    notes: ["Change the list you were given. Don't return anything."],
    hint: "Keep a marker for where the next non-zero number belongs.",
    approach:
      "Walk the list with a write position. Each non-zero number swaps into that position, which then moves on. Zeros drift to the end. O(n) time, O(1) space.",
    fn: "moveZeroes",
    params: [["nums", "int[]"]],
    returns: "void",
    inPlace: true,
    tests: [
      t([[0, 5, 0, 2, 9]], [5, 2, 9, 0, 0]),
      t([[0]], [0]),
      t([[1, 2, 3]], [1, 2, 3]),
      t([[0, 0, 1]], [1, 0, 0]),
      t([[4, 0]], [4, 0]),
      t([[0, -1, 0, -2]], [-1, -2, 0, 0]),
      t([[0, 0, 0]], [0, 0, 0]),
    ],
    solution: {
      python: `class Solution:
    def moveZeroes(self, nums: List[int]) -> None:
        write = 0
        for i in range(len(nums)):
            if nums[i] != 0:
                nums[write], nums[i] = nums[i], nums[write]
                write += 1`,
      cpp: `class Solution {
public:
    void moveZeroes(vector<int>& nums) {
        int write = 0;
        for (int i = 0; i < (int)nums.size(); i++)
            if (nums[i] != 0) swap(nums[write++], nums[i]);
    }
};`,
      java: `class Solution {
    public void moveZeroes(int[] nums) {
        int write = 0;
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] != 0) {
                int held = nums[write];
                nums[write++] = nums[i];
                nums[i] = held;
            }
        }
    }
}`,
    },
  },
];
