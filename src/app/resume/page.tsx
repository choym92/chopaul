import { Metadata } from "next";
import Link from "next/link";
import { sanityFetch } from "@/lib/sanity/client";
import { resumeQuery, resumePdfQuery } from "@/lib/sanity/queries";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { SectionLabel } from "@/components/section-label";
import { PortableText } from "@/components/portable-text";

export const metadata: Metadata = {
  title: "Resume",
  description: "Professional experience, education, and skills.",
};

type ResumeData = {
  summary?: string;
  experience?: {
    company: string;
    role: string;
    startDate: string;
    endDate?: string;
    description?: unknown[];
  }[];
  education?: {
    institution: string;
    degree: string;
    startDate?: string;
    endDate?: string;
  }[];
  skills?: { category: string; items: string[] }[];
  projects?: { title: string; slug: { current: string }; description: string }[];
  projectEntries?: { title: string; url?: string; description?: unknown[] }[];
} | null;

type ResumePdfData = {
  resumeUrl?: string;
} | null;

const MONTHS = [
  "Jan.", "Feb.", "Mar.", "Apr.", "May", "June",
  "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec.",
];

// Sanity dates are date-only strings, so read them in UTC to avoid day shifts.
function formatMonthYear(date: string) {
  const d = new Date(date);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function formatEducationDates(startDate?: string, endDate?: string) {
  if (!startDate) {
    // Only a graduation date: mark it as expected while it is still ahead.
    if (!endDate) return "Present";
    const expected = new Date(endDate) > new Date();
    return `${expected ? "Expected " : ""}${formatMonthYear(endDate)}`;
  }
  const startYear = new Date(startDate).getUTCFullYear();
  if (!endDate) return `${startYear} \u2013 Present`;
  const endYear = new Date(endDate).getUTCFullYear();
  return startYear === endYear ? `${endYear}` : `${startYear} \u2013 ${endYear}`;
}

function paragraphs(key: string, texts: string[]) {
  return texts.map((text, i) => ({
    _type: "block",
    _key: `${key}-${i}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `${key}-${i}-0`, text, marks: [] }],
  }));
}

type ProjectEntry = {
  title: string;
  url?: string;
  linkLabel?: string;
  description?: unknown[];
};

// Project entries kept in code. An entry with the same title in Sanity replaces
// the one here, so this can be deleted once the entry is added in the Studio.
const LOCAL_PROJECT_ENTRIES: ProjectEntry[] = [
  {
    title: "Self-Tuning Rover: Physical AI Agent",
    url: "https://www.chopaul.com/blog/i-wanted-jarvis",
    linkLabel: "Blog post",
    description: paragraphs("rover", [
      "A wheeled robot you talk to: it recognizes its owner by face, localizes and navigates with SLAM and an extended Kalman filter, and holds a spoken conversation. Person detection and face recognition run as TensorRT FP16 engines on an 8 GB Jetson GPU; speech and a Gemma LLM run locally on a Mac mini.",
      "A memory layer is the foundation for self-improvement. In progress: the agent proposes edits to its own prompt, tools, memory and controller gains, and each edit is kept or reverted by replaying the robot\u2019s logs.",
    ]),
  },
];

function mergeProjectEntries(
  entries: NonNullable<NonNullable<ResumeData>["projectEntries"]>
): ProjectEntry[] {
  const titles = new Set(entries.map((entry) => entry.title));
  return [
    ...LOCAL_PROJECT_ENTRIES.filter((entry) => !titles.has(entry.title)),
    ...entries,
  ];
}

export default async function ResumePage() {
  const [resume, pdf] = await Promise.all([
    sanityFetch<ResumeData>({ query: resumeQuery, tags: ["resume"] }),
    sanityFetch<ResumePdfData>({ query: resumePdfQuery, tags: ["author"] }),
  ]);

  return (
    <>
      <Nav />
      <main className="pt-24 pb-16 px-6 mx-auto max-w-[720px]">
        <div className="flex items-center justify-between mb-10">
          <div>
            <SectionLabel>Resume</SectionLabel>
            <h1 className="text-text-primary text-2xl font-light">
              Experience &amp; Skills
            </h1>
          </div>
          {pdf?.resumeUrl && (
            <a
              href={pdf.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-text-primary border border-border rounded px-3 py-1.5 hover:bg-surface transition-colors"
            >
              Download PDF
            </a>
          )}
        </div>

        {/* Summary */}
        {resume?.summary && (
          <section className="mb-12">
            <h2 className="text-text-primary text-lg font-light mb-6">
              Summary
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed">
              {resume.summary}
            </p>
          </section>
        )}

        {/* Experience */}
        {resume?.experience && resume.experience.length > 0 && (
          <section className="mb-12">
            <h2 className="text-text-primary text-lg font-light mb-6">
              Experience
            </h2>
            <div className="space-y-8">
              {resume.experience.map((job, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between gap-4 mb-1">
                    <h3 className="text-text-primary text-sm font-medium">
                      {job.role}
                    </h3>
                    <span className="text-text-faint text-xs whitespace-nowrap">
                      {formatMonthYear(job.startDate)} &ndash;{" "}
                      {job.endDate ? formatMonthYear(job.endDate) : "Present"}
                    </span>
                  </div>
                  <p className="text-text-muted text-xs mb-2">{job.company}</p>
                  {job.description && (
                    <div className="text-text-secondary text-sm">
                      <PortableText value={job.description} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {resume?.education && resume.education.length > 0 && (
          <section className="mb-12">
            <h2 className="text-text-primary text-lg font-light mb-6">
              Education
            </h2>
            <div className="space-y-6">
              {resume.education.map((edu, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between gap-4 mb-1">
                    <h3 className="text-text-primary text-sm font-medium">
                      {edu.degree}
                    </h3>
                    <span className="text-text-faint text-xs whitespace-nowrap">
                      {formatEducationDates(edu.startDate, edu.endDate)}
                    </span>
                  </div>
                  <p className="text-text-muted text-xs">{edu.institution}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {resume?.skills && resume.skills.length > 0 && (
          <section className="mb-12">
            <h2 className="text-text-primary text-lg font-light mb-6">
              Skills
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {resume.skills.map((group) => (
                <div key={group.category}>
                  <h3 className="text-text-secondary text-xs font-medium uppercase tracking-wider mb-2">
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="text-[11px] text-text-muted border border-divider rounded px-2 py-0.5"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {resume?.projectEntries && resume.projectEntries.length > 0 ? (
          <section>
            <h2 className="text-text-primary text-lg font-light mb-6">
              Projects
            </h2>
            <div className="space-y-8">
              {mergeProjectEntries(resume.projectEntries).map((entry, i) => (
                <div key={i}>
                  <div className="flex items-baseline justify-between gap-4 mb-1">
                    <h3 className="text-text-primary text-sm font-medium">
                      {entry.title}
                    </h3>
                    {entry.url && (
                      <a
                        href={entry.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-text-faint text-xs whitespace-nowrap hover:text-text-primary transition-colors"
                      >
                        {entry.linkLabel ?? new URL(entry.url).hostname}
                      </a>
                    )}
                  </div>
                  {entry.description && (
                    <div className="text-text-secondary text-sm">
                      <PortableText value={entry.description} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        ) : resume?.projects && resume.projects.length > 0 ? (
          <section>
            <h2 className="text-text-primary text-lg font-light mb-6">
              Projects
            </h2>
            <div className="space-y-4">
              {resume.projects.map((project) => (
                <Link
                  key={project.slug.current}
                  href={`/projects/${project.slug.current}`}
                  className="block group"
                >
                  <h3 className="text-text-primary text-sm font-medium group-hover:text-text-primary transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-text-muted text-sm leading-relaxed">
                    {project.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
