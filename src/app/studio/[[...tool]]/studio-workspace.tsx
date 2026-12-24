"use client";

import { NextStudio } from "next-sanity/studio";

import config from "../../../../sanity.config";

/** Loaded on its own so the loading screen appears before the large Studio bundle. */
export default function StudioWorkspace() {
  return <NextStudio config={config} />;
}
