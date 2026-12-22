// Home page
// Writing and projects in one list, newest first. A project without its own date
// uses the day it was added to the site.
export const workQuery = `
  *[_type in ["post", "project"]] {
    "type": _type,
    title,
    "slug": slug.current,
    "description": coalesce(excerpt, description),
    "date": coalesce(publishedAt, date, _createdAt),
    "tags": coalesce(tags, techStack),
    "image": coalesce(image.asset->url, body[_type == "media" && defined(poster)][0].poster),
    "imageRatio": image.asset->metadata.dimensions.aspectRatio
  } | order(date desc)
`;

export const authorBioQuery = `
  *[_type == "author"][0] {
    bio, socialLinks, nowContent
  }
`;

// Blog
export const allPostsQuery = `
  *[_type == "post"] | order(publishedAt desc) {
    title, slug, excerpt, publishedAt, tags, _updatedAt
  }
`;

export const postBySlugQuery = `
  *[_type == "post" && slug.current == $slug][0] {
    title, slug, excerpt, body, publishedAt, _updatedAt, tags, image
  }
`;

// Projects
export const projectBySlugQuery = `
  *[_type == "project" && slug.current == $slug][0] {
    title, slug, description, body, techStack, links, image
  }
`;

// About
export const aboutQuery = `
  *[_type == "author"][0] {
    name, title, skills, nowContent, nowUpdatedAt, image
  }
`;

// Resume
export const resumeQuery = `
  *[_type == "resume"][0] {
    summary, experience, education, skills, projectEntries,
    projects[]-> { title, slug, description }
  }
`;

export const resumePdfQuery = `
  *[_type == "author"][0] {
    "resumeUrl": resumePdf.asset->url
  }
`;

// All projects (for sitemap + generateStaticParams)
export const allProjectsQuery = `
  *[_type == "project"] | order(order asc) { title, slug, _updatedAt }
`;
