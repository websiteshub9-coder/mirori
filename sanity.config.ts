import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";

import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { isSingletonType } from "./src/sanity/lib/singletons";
import { aiDraftPlugin, isAiDraftingEnabled } from "./src/sanity/plugins/ai-draft";
import { publishRevalidatePlugin } from "./src/sanity/plugins/publish-revalidate";
import { standardPolicyPlugin } from "./src/sanity/plugins/standard-policy";
import { presentationConfig } from "./src/sanity/presentation";
import { schemaTypes } from "./src/sanity/schemas";
import { structure } from "./src/sanity/structure";

const configuredProjectId = projectId || "unconfigured";

const SINGLETON_ACTIONS = new Set(["publish", "discardChanges", "restore", "unpublish"]);

/**
 * Sanity Studio configuration.
 * projectId must be set via NEXT_PUBLIC_SANITY_PROJECT_ID before using /studio.
 * "unconfigured" is a build-time placeholder only — not a real Sanity project.
 *
 * The Preview tool needs SANITY_API_READ_TOKEN and the draft-mode routes to show drafts.
 */
export default defineConfig({
  name: "mirori",
  title: "Mirori CMS",
  projectId: configuredProjectId,
  dataset,
  basePath: "/studio",
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((template) => !isSingletonType(template.schemaType)),
  },
  document: {
    actions: (prev, { schemaType }) => {
      if (!isSingletonType(schemaType)) return prev;
      return prev.filter(({ action }) => (action ? SINGLETON_ACTIONS.has(action) : true));
    },
    newDocumentOptions: (prev, { creationContext }) => {
      if (creationContext.type === "global") {
        return prev.filter((template) => !isSingletonType(template.templateId));
      }
      return prev;
    },
  },
  plugins: [
    structureTool({ structure }),
    presentationTool(presentationConfig),
    // Query console for developers; it would only confuse editors on the live site.
    ...(process.env.NODE_ENV === "development"
      ? [visionTool({ defaultApiVersion: apiVersion })]
      : []),
    publishRevalidatePlugin(),
    standardPolicyPlugin(),
    ...(isAiDraftingEnabled() ? [aiDraftPlugin()] : []),
  ],
});
