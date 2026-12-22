import { defineType } from "sanity";

export const blockContent = defineType({
  name: "blockContent",
  title: "Block Content",
  type: "array",
  of: [
    {
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "H2", value: "h2" },
        { title: "H3", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
          { title: "Code", value: "code" },
        ],
        annotations: [
          {
            name: "link",
            type: "object",
            title: "Link",
            fields: [{ name: "href", type: "url", title: "URL" }],
          },
        ],
      },
    },
    { type: "image", options: { hotspot: true } },
    {
      name: "code",
      title: "Code Block",
      type: "object",
      fields: [
        { name: "language", type: "string", title: "Language" },
        { name: "code", type: "text", title: "Code" },
      ],
    },
    {
      name: "callout",
      title: "Callout",
      type: "object",
      fields: [
        {
          name: "type",
          type: "string",
          options: { list: ["info", "warning", "tip"] },
          initialValue: "info",
        },
        { name: "text", type: "text" },
      ],
    },
    {
      // Photo or video that ships with the site (public/), e.g. /blog/kalman/kalman-talking.mp4
      name: "media",
      title: "Site Photo or Video",
      type: "object",
      fields: [
        {
          name: "src",
          type: "string",
          title: "File path (starts with /blog/)",
        },
        { name: "poster", type: "string", title: "Video poster path" },
        { name: "alt", type: "string", title: "Description" },
        { name: "caption", type: "string", title: "Caption" },
        { name: "width", type: "number", title: "File width (px)" },
        { name: "height", type: "number", title: "File height (px)" },
        { name: "displayWidth", type: "number", title: "Widest it shows (px)" },
      ],
      preview: { select: { title: "caption", subtitle: "src" } },
    },
  ],
});
