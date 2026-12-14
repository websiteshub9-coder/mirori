# Homepage section architecture

## Model

`homepage.sections` is an array of **named object types** (discriminated by `_type`). Editors cannot enter arbitrary component names or raw HTML as section types.

Shared base fields on every section:

- `visible`
- `heading`
- `description`
- `cta` (optional)

## Frontend registry

`src/sanity/sections/registry.ts` is the allow-list.

- `selectRenderableSections()` drops hidden + unknown types
- Feature/page code should switch on `_type` with exhaustive handling

## How to add a new section type safely

1. Add `src/sanity/schemas/sections/<name>Section.ts` using `sectionBaseFields`.
2. Export it from `src/sanity/schemas/sections/index.ts`.
3. Add the name to `HOMEPAGE_SECTION_TYPES` in `src/sanity/lib/validation.ts`.
4. Extend GROQ `sectionProjection` if new fields are needed (`src/sanity/queries/index.ts`).
5. Add registry metadata in `src/sanity/sections/registry.ts`.
6. Add/adjust unit tests (`section-registry`, `schema-inventory`).
7. Add the React renderer in `src/features/homepage/sections/` and wire it through `section-renderer.tsx`.
8. Add/adjust unit tests (`section-registry`, homepage rendering).

## Hero Polaroid collage

`heroSection.polaroids[]` uses `polaroidFrame` objects with slots:

- `upperLeft` (~-9°)
- `lowerLeft` (~+7°)
- `main` (~-3°, largest, optional handwritten caption)
- `rightRear` (~+8°)

Each Polaroid is an independent image element. Do not upload a flattened collage as a single asset.

## Reuse on other pages

Service and location pages currently use **explicit fields** (clearer for editors) rather than a full page-builder array. Shared section objects can be adopted later where a builder is genuinely needed — reuse the same typed registry.
