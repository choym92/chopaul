import { Metadata } from "next";
import { sanityFetch } from "@/lib/sanity/client";
import { workQuery } from "@/lib/sanity/queries";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { SectionLabel } from "@/components/section-label";
import { WorkIndex } from "@/components/work-index";
import type { WorkEntry } from "@/lib/work";
import { dotsFor } from "@/lib/writing-map";

export const metadata: Metadata = {
  title: "Blog",
  description: "Thoughts on data science, AI, and building things.",
};

export default async function BlogPage() {
  const work = await sanityFetch<WorkEntry[]>({
    query: workQuery,
    tags: ["post", "project"],
  });
  const posts = (work || []).filter((entry) => entry.type === "post");

  return (
    <>
      <Nav />
      <main className="pt-24 pb-16 px-6 mx-auto max-w-[1200px]">
        <SectionLabel>Blog</SectionLabel>
        <h1 className="text-text-primary text-2xl font-light mb-10">
          Writing
        </h1>

        {posts.length === 0 ? (
          <p className="text-text-muted text-sm">No posts yet.</p>
        ) : (
          <WorkIndex entries={posts} dots={dotsFor(posts)} />
        )}
      </main>
      <Footer />
    </>
  );
}
