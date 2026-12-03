/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  agentRules: false,
  turbopack: {
    // Pin explicitly: this folder sits under $HOME, which is also an
    // unrelated project's root (its own package-lock.json), so Turbopack's
    // automatic root detection would otherwise walk up into that project.
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
