import { buildLinkedinSeoInfraMarkdown } from "@/lib/linkedin-seo-infra-markdown";

// The agent-ready spec as plain Markdown, so a dev can point a coding agent at
// the URL or `curl` it into their repo. Built from the same content as the page.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLinkedinSeoInfraMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": 'inline; filename="linkedin-seo-infra.md"',
    },
  });
}
