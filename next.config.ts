import type { NextConfig } from "next";

/** Where the Library used to live, so old bookmarks and shared links still work. */
const topicQuery = [{ type: "query" as const, key: "topic", value: "(?<topic>[a-z-]+)" }];
const OLD_LIBRARY_PATHS = [
  { source: "/deep-dive/learn", has: topicQuery, destination: "/library/:topic" },
  { source: "/deep-dive/practice", has: topicQuery, destination: "/library/:topic?view=questions" },
  { source: "/deep-dive/content/:id", destination: "/library/content/:id" },
  { source: "/deep-dive/bookmarks", destination: "/library/saved" },
  { source: "/deep-dive/search", destination: "/search" },
  { source: "/deep-dive/:section/questions", destination: "/library/:section?view=questions" },
  { source: "/deep-dive/:section/concepts", destination: "/library/:section" },
  { source: "/deep-dive/:page(learn|practice|progress)", destination: "/library" },
  { source: "/deep-dive/:section", destination: "/library/:section" },
  { source: "/deep-dive", destination: "/library" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  /**
   * PGlite ships Postgres as WASM and resolves its assets at runtime. Bundling
   * it breaks that resolution — the loader hands Node a URL where a path is
   * expected — so it has to stay an external require on the server.
   */
  serverExternalPackages: ["@electric-sql/pglite"],
  async redirects() {
    return OLD_LIBRARY_PATHS.map((r) => ({ ...r, permanent: false }));
  },
};

export default nextConfig;
