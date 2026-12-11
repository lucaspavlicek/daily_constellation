import { readFileSync } from "node:fs";
import { cloudflare } from "@cloudflare/vite-plugin";
import basicSsl from "@vitejs/plugin-basic-ssl";
import { imageSize } from "image-size";
import { Marked } from "marked";
import { defineConfig } from "vite";

const imageFile = (href) => new URL(`./public/${href}`, import.meta.url);

// Turns a .md file into { html, sections } when the site builds, so no markdown code
// reaches the browser. Each "#" heading is a section in the table of contents.
function renderGuide(markdown) {
  const sections = [];
  const marked = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const title = this.parser.parseInline(tokens);
        if (depth > 1) return `<h${depth + 1}>${title}</h${depth + 1}>`;
        const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        sections.push({ id, title });
        return `<h2 id="${id}">${title}</h2>`;
      },
      // Screenshots are taken at double resolution, so they show at half size. Knowing
      // the size up front stops the text jumping as images load.
      image({ href, text }) {
        const { width, height } = imageSize(readFileSync(imageFile(href)));
        return `<img src="${href}" alt="${text}" width="${width / 2}" height="${height / 2}" loading="lazy">`;
      },
      link({ href, tokens }) {
        if (!/^https?:/.test(href)) return false;
        return `<a href="${href}" target="_blank" rel="noopener">${this.parser.parseInline(tokens)}</a>`;
      },
    },
  });
  const html = marked.parse(markdown);
  return { html, sections };
}

const markdownGuide = {
  name: "markdown-guide",
  transform(source, id) {
    if (!id.endsWith(".md")) return null;
    return { code: `export default ${JSON.stringify(renderGuide(source))};`, map: null };
  },
};

// "npm run phone" serves the site over HTTPS, because browsers only allow the hashing
// the game needs on HTTPS or localhost. The certificate is self-signed, so a phone
// shows a warning to tap through once. The deployed site doesn't use this.
export default defineConfig(({ mode }) => ({
  plugins: [cloudflare(), markdownGuide, ...(mode === "phone" ? [basicSsl()] : [])],
}));
