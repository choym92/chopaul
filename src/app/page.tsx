import { sanityFetch } from "@/lib/sanity/client";
import { workQuery, authorBioQuery } from "@/lib/sanity/queries";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/home/hero";
import { Now } from "@/components/home/now";
import { SectionLabel } from "@/components/section-label";
import { WorkIndex } from "@/components/work-index";
import type { WorkEntry } from "@/lib/work";
import { dotsFor } from "@/lib/writing-map";
import { AboutSnippet } from "@/components/home/about-snippet";

type AuthorBio = { bio: string; nowContent?: unknown[]; socialLinks?: { github?: string; linkedin?: string; email?: string } } | null;

export default async function Home() {
  const [work, author] = await Promise.all([
    sanityFetch<WorkEntry[]>({ query: workQuery, tags: ["post", "project"] }),
    sanityFetch<AuthorBio>({ query: authorBioQuery, tags: ["author"] }),
  ]);
  const entries = work || [];

  return (
    <>
      <Nav />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Youngmin Cho",
                url: process.env.NEXT_PUBLIC_SITE_URL || "https://chopaul.com",
                description:
                  "Data scientist building AI-powered tools. Portfolio, projects, and writing by Youngmin Cho.",
              },
              {
                "@context": "https://schema.org",
                "@type": "Person",
                name: "Youngmin Cho",
                jobTitle: "Data Science Lead",
                url: process.env.NEXT_PUBLIC_SITE_URL || "https://chopaul.com",
                sameAs: [
                  author?.socialLinks?.github,
                  author?.socialLinks?.linkedin,
                ].filter(Boolean),
              },
            ]),
          }}
        />
        <Hero />
        <Now content={author?.nowContent ?? null} />
        <section id="work" className="py-16 px-6 border-b border-divider scroll-mt-14">
          <div className="mx-auto max-w-[1200px]">
            <SectionLabel>Work</SectionLabel>
            <WorkIndex entries={entries} dots={dotsFor(entries)} />
          </div>
        </section>
        <AboutSnippet bio={author?.bio ?? null} />
      </main>
      <Footer />
    </>
  );
}
