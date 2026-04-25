export interface RoadmapNode {
  id: string
  title: string
  description: string
  difficulty: "beginner" | "intermediate" | "advanced"
  resources: { name: string; url: string }[]
  estimatedHours: number
}

export interface RoadmapPhase {
  id: string
  title: string
  description: string
  nodes: RoadmapNode[]
}

export interface Roadmap {
  id: string
  title: string
  description: string
  estimatedWeeks: number
  difficulty: "beginner" | "intermediate" | "advanced"
  totalNodes: number
  phases: RoadmapPhase[]
}

export const dsaRoadmap: Roadmap = {
  id: "dsa",
  title: "Data Structures & Algorithms",
  description: "Master DSA from basics to advanced. Crack FAANG interviews and competitive programming.",
  estimatedWeeks: 24,
  difficulty: "intermediate",
  totalNodes: 32,
  phases: [
    {
      id: "phase-1",
      title: "Phase 1 — Fundamentals",
      description: "Core data structures every developer must know",
      nodes: [
        { id: "arrays", title: "Arrays & Strings", description: "Static and dynamic arrays, 2D arrays, string manipulation", difficulty: "beginner", resources: [{ name: "LeetCode Problems", url: "https://leetcode.com/tag/array/" }, { name: "GeeksforGeeks", url: "https://www.geeksforgeeks.org/array-data-structure/" }], estimatedHours: 8 },
        { id: "linked-list", title: "Linked Lists", description: "Singly, doubly, circular linked lists. Reversal, cycle detection", difficulty: "beginner", resources: [{ name: "Visualgo", url: "https://visualgo.net/en/list" }, { name: "LeetCode", url: "https://leetcode.com/tag/linked-list/" }], estimatedHours: 6 },
        { id: "stacks-queues", title: "Stacks & Queues", description: "LIFO, FIFO, monotonic stacks, deque. Classic problems.", difficulty: "beginner", resources: [{ name: "LeetCode", url: "https://leetcode.com/tag/stack/" }], estimatedHours: 5 },
        { id: "hashing", title: "Hashing", description: "Hash maps, hash sets, collision resolution. Frequency counting.", difficulty: "beginner", resources: [{ name: "LeetCode", url: "https://leetcode.com/tag/hash-table/" }], estimatedHours: 4 },
      ],
    },
    {
      id: "phase-2",
      title: "Phase 2 — Core Algorithms",
      description: "Essential algorithmic techniques for problem solving",
      nodes: [
        { id: "binary-search", title: "Binary Search", description: "Binary search on arrays, answer, rotated arrays. Template approaches.", difficulty: "beginner", resources: [{ name: "LeetCode Binary Search", url: "https://leetcode.com/tag/binary-search/" }], estimatedHours: 6 },
        { id: "recursion", title: "Recursion", description: "Base cases, recursive trees, memoization intro. Tower of Hanoi.", difficulty: "intermediate", resources: [{ name: "Recursion Playlist", url: "https://youtube.com" }], estimatedHours: 8 },
        { id: "sorting", title: "Sorting Algorithms", description: "Merge sort, quick sort, counting sort, heap sort. Time complexity.", difficulty: "intermediate", resources: [{ name: "Visualgo Sorting", url: "https://visualgo.net/en/sorting" }], estimatedHours: 6 },
        { id: "two-pointers", title: "Two Pointers", description: "Sliding window, fast/slow pointers. Container with most water.", difficulty: "intermediate", resources: [{ name: "LeetCode", url: "https://leetcode.com/tag/two-pointers/" }], estimatedHours: 5 },
        { id: "sliding-window", title: "Sliding Window", description: "Fixed and variable window. Substring problems. Maximum subarray.", difficulty: "intermediate", resources: [{ name: "LeetCode", url: "https://leetcode.com/tag/sliding-window/" }], estimatedHours: 5 },
      ],
    },
    {
      id: "phase-3",
      title: "Phase 3 — Trees",
      description: "Tree-based data structures and traversal algorithms",
      nodes: [
        { id: "binary-trees", title: "Binary Trees", description: "Traversals (inorder, preorder, postorder), height, diameter, LCA.", difficulty: "intermediate", resources: [{ name: "LeetCode Trees", url: "https://leetcode.com/tag/tree/" }], estimatedHours: 8 },
        { id: "bst", title: "Binary Search Trees", description: "Insert, delete, search. Successor, predecessor. Balanced BST.", difficulty: "intermediate", resources: [{ name: "Visualgo BST", url: "https://visualgo.net/en/bst" }], estimatedHours: 6 },
        { id: "heaps", title: "Heaps / Priority Queue", description: "Min heap, max heap. Heap sort. Top-K problems. K closest points.", difficulty: "intermediate", resources: [{ name: "LeetCode Heap", url: "https://leetcode.com/tag/heap-priority-queue/" }], estimatedHours: 6 },
        { id: "tries", title: "Tries (Prefix Trees)", description: "Word search, autocomplete. Implementation and applications.", difficulty: "advanced", resources: [{ name: "LeetCode Trie", url: "https://leetcode.com/tag/trie/" }], estimatedHours: 5 },
      ],
    },
    {
      id: "phase-4",
      title: "Phase 4 — Graphs",
      description: "Graph algorithms powering social networks, maps, and more",
      nodes: [
        { id: "bfs", title: "Breadth-First Search", description: "Level-order traversal, shortest path in unweighted graphs, 0-1 BFS.", difficulty: "intermediate", resources: [{ name: "LeetCode BFS", url: "https://leetcode.com/tag/breadth-first-search/" }], estimatedHours: 6 },
        { id: "dfs", title: "Depth-First Search", description: "Connected components, cycle detection, topological sort base.", difficulty: "intermediate", resources: [{ name: "LeetCode DFS", url: "https://leetcode.com/tag/depth-first-search/" }], estimatedHours: 6 },
        { id: "dijkstra", title: "Dijkstra's Algorithm", description: "Shortest path in weighted graphs. Bellman-Ford. Floyd-Warshall.", difficulty: "advanced", resources: [{ name: "CP Algorithms", url: "https://cp-algorithms.com/graph/dijkstra.html" }], estimatedHours: 8 },
        { id: "union-find", title: "Union Find (DSU)", description: "Disjoint set union. Path compression. Union by rank. Kruskal's MST.", difficulty: "advanced", resources: [{ name: "LeetCode Union Find", url: "https://leetcode.com/tag/union-find/" }], estimatedHours: 5 },
        { id: "topo-sort", title: "Topological Sort", description: "Kahn's algorithm, DFS-based. Course schedule. Dependency resolution.", difficulty: "advanced", resources: [{ name: "LeetCode Graph", url: "https://leetcode.com/tag/topological-sort/" }], estimatedHours: 5 },
      ],
    },
    {
      id: "phase-5",
      title: "Phase 5 — Advanced Topics",
      description: "Advanced techniques for competitive programming & FAANG",
      nodes: [
        { id: "dp", title: "Dynamic Programming", description: "Memoization, tabulation. LCS, LIS, knapsack, coin change. Patterns.", difficulty: "advanced", resources: [{ name: "DP Patterns", url: "https://leetcode.com/discuss/general-discussion/458695" }], estimatedHours: 20 },
        { id: "greedy", title: "Greedy Algorithms", description: "Activity selection, interval scheduling, Huffman coding. Proof by exchange.", difficulty: "advanced", resources: [{ name: "LeetCode Greedy", url: "https://leetcode.com/tag/greedy/" }], estimatedHours: 8 },
        { id: "backtracking", title: "Backtracking", description: "N-Queens, Sudoku solver, permutations, subsets, combination sum.", difficulty: "advanced", resources: [{ name: "LeetCode Backtracking", url: "https://leetcode.com/tag/backtracking/" }], estimatedHours: 8 },
        { id: "bit-manipulation", title: "Bit Manipulation", description: "XOR tricks, counting bits, power of 2, bitmasking DP.", difficulty: "advanced", resources: [{ name: "LeetCode Bit", url: "https://leetcode.com/tag/bit-manipulation/" }], estimatedHours: 5 },
      ],
    },
    {
      id: "phase-6",
      title: "Phase 6 — System Design Basics",
      description: "High-level design concepts for interviews",
      nodes: [
        { id: "sd-basics", title: "System Design Fundamentals", description: "Scalability, load balancing, caching, databases, CAP theorem.", difficulty: "advanced", resources: [{ name: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" }], estimatedHours: 10 },
        { id: "sd-practice", title: "Practice Problems", description: "Design URL shortener, Twitter, WhatsApp, Netflix, Uber.", difficulty: "advanced", resources: [{ name: "Grokking System Design", url: "https://www.educative.io/courses/grokking-the-system-design-interview" }], estimatedHours: 15 },
      ],
    },
  ],
}

export const webDevRoadmap: Roadmap = {
  id: "full-stack-web",
  title: "Full Stack Web Development",
  description: "From HTML/CSS basics to deploying production Next.js apps. The modern web dev path.",
  estimatedWeeks: 20,
  difficulty: "beginner",
  totalNodes: 28,
  phases: [
    { id: "phase-1", title: "Phase 1 — HTML/CSS/JS Basics", description: "The foundation of the web", nodes: [
      { id: "html", title: "HTML Fundamentals", description: "Semantic HTML, forms, accessibility, SEO basics", difficulty: "beginner", resources: [{ name: "MDN HTML", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" }], estimatedHours: 10 },
      { id: "css", title: "CSS & Flexbox/Grid", description: "Selectors, box model, Flexbox, CSS Grid, responsive design, animations", difficulty: "beginner", resources: [{ name: "CSS Tricks", url: "https://css-tricks.com" }, { name: "Flexbox Froggy", url: "https://flexboxfroggy.com" }], estimatedHours: 15 },
      { id: "js-basics", title: "JavaScript Fundamentals", description: "Variables, functions, DOM manipulation, events, async/await, fetch API", difficulty: "beginner", resources: [{ name: "javascript.info", url: "https://javascript.info" }], estimatedHours: 30 },
    ]},
    { id: "phase-2", title: "Phase 2 — React & Next.js", description: "Modern frontend development", nodes: [
      { id: "react", title: "React Fundamentals", description: "Components, props, state, hooks (useState, useEffect, useContext)", difficulty: "intermediate", resources: [{ name: "React Docs", url: "https://react.dev" }], estimatedHours: 20 },
      { id: "nextjs", title: "Next.js App Router", description: "Server Components, Client Components, routing, API routes, metadata", difficulty: "intermediate", resources: [{ name: "Next.js Docs", url: "https://nextjs.org/docs" }], estimatedHours: 20 },
      { id: "typescript", title: "TypeScript", description: "Types, interfaces, generics, enums. Using TypeScript with React.", difficulty: "intermediate", resources: [{ name: "TypeScript Docs", url: "https://www.typescriptlang.org/docs" }], estimatedHours: 15 },
    ]},
    { id: "phase-3", title: "Phase 3 — Backend", description: "Server-side development", nodes: [
      { id: "node-express", title: "Node.js & Express", description: "REST APIs, middleware, authentication, error handling", difficulty: "intermediate", resources: [{ name: "Express Docs", url: "https://expressjs.com" }], estimatedHours: 20 },
      { id: "api-design", title: "API Design", description: "REST principles, GraphQL basics, API versioning, documentation", difficulty: "intermediate", resources: [{ name: "REST API Tutorial", url: "https://restfulapi.net" }], estimatedHours: 8 },
    ]},
    { id: "phase-4", title: "Phase 4 — Databases", description: "Data persistence and querying", nodes: [
      { id: "postgresql", title: "PostgreSQL & SQL", description: "Schema design, joins, indexes, transactions, Supabase", difficulty: "intermediate", resources: [{ name: "PostgreSQL Tutorial", url: "https://www.postgresqltutorial.com" }], estimatedHours: 15 },
      { id: "nosql", title: "NoSQL (MongoDB/Redis)", description: "Document databases, Redis caching, when to use which", difficulty: "intermediate", resources: [{ name: "MongoDB University", url: "https://university.mongodb.com" }], estimatedHours: 10 },
    ]},
    { id: "phase-5", title: "Phase 5 — DevOps Basics", description: "Deployment and operations", nodes: [
      { id: "git", title: "Git & GitHub", description: "Branching, merging, PRs, GitHub Actions CI/CD", difficulty: "beginner", resources: [{ name: "Pro Git Book", url: "https://git-scm.com/book/en/v2" }], estimatedHours: 8 },
      { id: "docker", title: "Docker", description: "Containers, Dockerfile, docker-compose, basic orchestration", difficulty: "intermediate", resources: [{ name: "Docker Docs", url: "https://docs.docker.com" }], estimatedHours: 10 },
      { id: "deployment", title: "Deployment (Vercel/Railway)", description: "Deploy Next.js to Vercel, Node.js to Railway, env management", difficulty: "beginner", resources: [{ name: "Vercel Docs", url: "https://vercel.com/docs" }], estimatedHours: 5 },
    ]},
  ],
}

export const allRoadmaps = [
  { id: "dsa", title: "DSA", description: "Crack FAANG with Data Structures & Algorithms", difficulty: "intermediate", weeks: 24, nodes: 32, icon: "🧮" },
  { id: "full-stack-web", title: "Full Stack Web Dev", description: "HTML to production-ready Next.js apps", difficulty: "beginner", weeks: 20, nodes: 28, icon: "🌐" },
  { id: "devops", title: "DevOps", description: "Docker, Kubernetes, CI/CD, cloud infrastructure", difficulty: "intermediate", weeks: 16, nodes: 24, icon: "⚙️" },
  { id: "machine-learning", title: "Machine Learning", description: "Python, ML algorithms, deep learning, NLP", difficulty: "advanced", weeks: 28, nodes: 36, icon: "🤖" },
  { id: "open-source", title: "Open Source Contributor", description: "How to contribute to open source projects effectively", difficulty: "beginner", weeks: 8, nodes: 16, icon: "🔓" },
  { id: "android-dev", title: "Android Development", description: "Kotlin, Jetpack Compose, Android architecture", difficulty: "intermediate", weeks: 16, nodes: 22, icon: "📱" },
  { id: "system-design", title: "System Design", description: "Design scalable systems for senior interviews", difficulty: "advanced", weeks: 12, nodes: 20, icon: "🏗️" },
]
