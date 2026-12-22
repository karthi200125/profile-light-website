# Complete Project Analysis — Dynamic Project Categories Feature

> Scope: read-only analysis of the existing StraightLine Next.js project. No implementation, schema, database, package, or source modifications were made during this analysis.

## 1. Project architecture overview

### Verified stack
- **Framework:** Next.js `16.2.6` with the App Router. The project is bootstrapped from create-next-app and uses React `19.2.4` (`package.json`).
- **Language:** TypeScript `5`, with TSX components.
- **Styling:** Tailwind CSS `4.3.0` via `@import "tailwindcss"`, plus global CSS variables and utility classes in `app/globals.css`. No CSS-module system is used for the main site.
- **UI primitives:** Radix/Base UI-inspired local components plus shadcn-style components under `components/ui/`; examples include `Dialog`, `Select`, `Table`, `Form`, `Input`, `Textarea`, and `Button`.
- **Animation:** Framer Motion `12.40.0` through `lib/motion.ts`, `components/ui/Reveal.tsx`, `Stagger.tsx`, `Splitreveal.tsx`, and `ImageReveal.tsx`.
- **Database:** PostgreSQL (`prisma/schema.prisma`) with Prisma `6.19.3`.
- **Storage:** Cloudinary (`cloudinary` package `2.10.0` and `next-cloudinary` `6.17.5`).
- **Validation:** Zod `4.4.3`; project forms also use React Hook Form `7.82.0` and `@hookform/resolvers` `5.4.0`.
- **Deployment-oriented integrations:** Vercel Analytics, Speed Insights, Google Analytics through `@next/third-parties`.

### Frontend architecture
- Server components are the default. Database-backed pages such as `app/admin/page.tsx` and `app/projects/page.tsx` are async server components.
- Interactive components explicitly use `"use client"`, including admin dialogs/forms, navbar, testimonials, FAQ, upload controls, and light-switch behavior.
- Shared page shell is implemented in `app/layout.tsx`: fixed navbar, page `children`, WhatsApp float, footer, analytics, and organization/local-business/website JSON-LD.
- Static content is separated into `data/*.ts`; site-wide values are in `constants/*.ts`; reusable visual primitives are in `components/ui/*.tsx`.

### Backend architecture
- There is no separate backend service. Server-side database access and mutations live in Next.js server components/actions.
- `use server` modules implement project queries/actions under `action/project/`.
- `app/api/upload/route.ts` is the only API route and accepts image uploads.
- Prisma is centralized in `lib/prisma.ts` using a development singleton pattern.
- No API route exists for project CRUD; CRUD is implemented through server actions.

### Authentication and authorization
- **Verified:** no authentication system or authorization guard exists in the inspected project.
- There is no NextAuth/Auth.js, Clerk, Supabase Auth, custom session, middleware, login page, or user-session model.
- `/admin` is publicly reachable as a normal App Router page. The only robots-level protection is in `app/robots.ts`, and security headers do not protect route data.
- `app/api/upload/route.ts` does not authenticate or authorize the uploader.

### Routing architecture
- App Router root routes:
  - `/` — `app/page.tsx`
  - `/projects` — `app/projects/page.tsx`
  - `/admin` — `app/admin/page.tsx`
  - `/privacy-policy` — `app/privacy-policy/page.tsx`
  - `/terms-and-conditions` — `app/terms-and-conditions/page.tsx`
  - `/{location}` — catch/validated dynamic route `app/[location]/page.tsx`
  - `/api/upload` — `app/api/upload/route.ts`
- There is no `/projects/[slug]` project-detail route despite project slug generation and `getProjectBySlug()`.
- `app/[location]/page.tsx` uses `generateStaticParams()` and only accepts location keys declared in `data/locations.ts`; unknown values call `notFound()`.

## 2. Complete relevant file structure

### Core application
- `app/layout.tsx` — root layout, global metadata, navbar/footer, global JSON-LD, analytics, WhatsApp float.
- `app/page.tsx` — homepage composition and homepage metadata/schema.
- `app/globals.css` — Tailwind import, CSS variables, base reset, selection/scrollbar/focus, reduced-motion behavior.
- `app/sitemap.ts` — static and location sitemap generation.
- `app/robots.ts` — robots rules and sitemap declaration.
- `app/manifest.ts` — web app manifest.
- `app/not-found.tsx`, `app/error.tsx` — global error/not-found UI.

### Projects
- `app/projects/page.tsx` — published-project listing page.
- `action/project/queries.ts` — all project reads and featured selection logic.
- `action/project/action.ts` — create, update, and delete project server actions.
- `action/project/slug.ts` — project title-to-slug generation.
- `lib/validations/project.ts` — Zod validation for project create/edit.
- `prisma/schema.prisma` — `Project` model and `ProjectType` enum.
- `components/FeaturedProjectCard.tsx`, `components/BeforeAfter.tsx`, `components/ProjectMeta.tsx` — project presentation.

### Admin
- `app/admin/page.tsx` — server wrapper loading all projects.
- `app/admin/AdminClient.tsx` — client-side search state and table shell.
- `app/admin/AdminHeader.tsx`, `app/admin/SearchProjects.tsx` — admin title/search/create controls.
- `app/admin/ProjectsTable.tsx`, `app/admin/ProjectRow.tsx` — project table and row actions.
- `app/admin/ProjectDialog.tsx` — create/edit dialog.
- `app/admin/ProjectForm.tsx` — complete project create/edit form.
- `app/admin/DeleteProjectDialog.tsx` — delete confirmation and Cloudinary/DB deletion flow.
- `app/admin/ProjectStatusBadge.tsx`, `app/admin/ProjectTypeBadge.tsx` — status/type presentation.
- `app/admin/EmptyProjects.tsx` — empty state.
- `components/CreateProjectButton.tsx` — opens project creation dialog.

### Homepage section and support files
- `components/sections/HeroSection.tsx`, `components/sections/HeroContent.tsx` — hero.
- `components/sections/About.tsx` — about section.
- `components/sections/Services.tsx` — static services cards.
- `components/sections/WhyChooseUs.tsx` — static value proposition and stats.
- `components/sections/FeaturedProjects.tsx` — database-backed featured projects.
- `components/sections/Testimonials.tsx` — static client carousel.
- `components/sections/FAQ.tsx` — interactive FAQ accordion.
- `components/sections/CTA.tsx` — contact CTA.
- `components/Footer.tsx` — global footer.
- `data/home.ts`, `data/services.ts`, `data/WhyChooseUs.ts`, `data/testimonials.ts`, `data/faq.ts`, `data/locations.ts` — static content.

### Upload and image support
- `app/api/upload/route.ts` — upload API.
- `lib/upload/upload.ts` — Cloudinary upload/delete functions.
- `lib/upload/cloudinary.ts` — Cloudinary SDK configuration.
- `lib/upload/upload-config.ts` — project image upload limits and folder.
- `lib/upload/upload-types.ts` — upload types and validation metadata.
- `lib/upload/useUpload.ts` — XHR upload hook with progress/cancel/error handling.
- `lib/upload/upload-utils.ts` — client-side file validation/dimension helpers.
- `components/upload/UploadField.tsx`, `UploadDropzone.tsx`, `UploadPreview.tsx`, `UploadProgress.tsx` — upload UI.

## 3. Homepage implementation analysis

### Root composition
- `app/page.tsx` — imports and composes `HeroSection`, `AboutSection`, `Services`, `WhyChooseUs`, `FeaturedProjects`/currently commented out, `Testimonials`, `FaqSection`, and `CTA`.
- The homepage currently contains **no rendered Featured Projects section** because `{/* <Projects /> */}` is commented out. The database-backed component exists but is not mounted on `/`.
- Footer is global, not homepage-local, and is rendered from `app/layout.tsx` by `Footer`.
- The root page includes homepage Organization, LocalBusiness, and FAQ JSON-LD generated by `lib/schema.ts`.
- Metadata: title, description, canonical, OpenGraph, Twitter, and robots are defined in `app/page.tsx`; global defaults are also defined in `app/layout.tsx`.

### Hero
- Component: `HeroSection` in `components/sections/HeroSection.tsx`, content wrapper `HeroContent` in `components/sections/HeroContent.tsx`.
- Data: `homeHero` in `data/home.ts`; static. The location route passes custom `eyebrow`, `headline`, and `description` props.
- Images: `/hero-off.webp` via `next/image`, priority loading, with a separate light-switch controller. `LightSwitchController`/`LightSwitch` coordinate image behavior.
- Animations/interactions: Framed entrance variants in `lib/motion.ts`; line-level blur-up; animated divider; `CustomButton` hover behavior; interactive hero light switch.
- Dependencies: `HeroContent`, `LightSwitchController`, `lib/motion.ts`, `CustomButton` behavior through HeroContent.

### About
- Component: `components/sections/About.tsx`.
- Data: hardcoded static JSX copy.
- Images: no section image.
- Animations: `Reveal` and `SplitReveal`.
- Dependencies: `Container`, `Section`, `SectionLabel`, `Reveal`, `SplitReveal`.

### Services
- Component: `components/sections/Services.tsx`.
- Data: static `SERVICES` array in `data/services.ts`; 3 entries, each with ID, title, description, and `/service-card-{n}.webp` image.
- Storage/loading: public-folder images loaded through `next/image` with `sizes="(max-width: 1024px) 100vw, 50vw"`.
- Interactions: mostly static cards with reveal/stagger motion and CSS overlays/transitions.
- This section is not database-driven and has no category relationship.

### Why Choose Us
- Component: `components/sections/WhyChooseUs.tsx`.
- Data: static copy in the component, list items from `data/WhyChooseUs.ts`, and `/why-choose-us.webp` public image.
- Images: Next.js `Image` with `sizes="(max-width:1024px) 100vw, 360px"` and `ImageReveal` wrapper.
- Interactions: reveal/split/stagger animations and `/projects` CTA.
- The 500+, 10+, and Bangalore stats are hardcoded.

### Featured Projects
- Component: `components/sections/FeaturedProjects.tsx`, database-backed; however currently omitted from `app/page.tsx`.
- Data: `getFeaturedProjects()` from `action/project/queries.ts`, server-side.
- Selection: published projects only, ordered by `displayOrder` ascending then `createdAt` descending; up to 3 entries, prioritizing featured flags when at least 3 published featured projects exist, otherwise filling remaining slots.
- Presentation: `FeaturedProjectCard`, `BeforeAfter`, `ProjectMeta`.
- Images: project `beforeImage`/`afterImage` Cloudinary URLs loaded through `next/image` in `BeforeAfter.tsx`, with responsive sizes and an `ImageReveal` wrapper.
- Interaction: Reveal and image hover animations; `CustomButton` links to `/projects`.

### Testimonials
- Component: `components/sections/Testimonials.tsx`, currently client component.
- Data: static `TESTIMONIALS` array in `data/testimonials.ts`.
- Images: every testimonial uses `/no-avatar.webp`; the array’s `image` property is unused.
- Interactions: previous/next state, Framer Motion `AnimatePresence`, no autoplay or persistent carousel state.

### FAQ
- Component: `components/sections/FAQ.tsx`.
- Data: homepage passes `homeFaq` from `data/home.ts`; location pages pass location FAQ data; static fallback `FAQS` exists in `data/faq.ts` but is not used by the exported `FaqSection` call in the inspected homepage/location composition.
- Image: public `/frequently-asked-question.webp`, not the `image` prop because the component currently hardcodes this source and ignores the prop.
- Interaction: first item open by default, accordion state with plus/minus icons and Framer Motion-style reveal components.
- Schema: homepage/location calls add FAQ JSON-LD in `lib/schema.ts`.

### Contact CTA
- Component: `components/sections/CTA.tsx`.
- Data: `siteConfig` for WhatsApp/phone and static CTA copy.
- Interaction: WhatsApp, telephone, and `/contact` link actions. **Important:** no `app/contact/page.tsx` is present, so the CTA `/contact` links resolve to the Next.js dynamic `[location]` route and call `notFound()` unless `contact` is later added to `LOCATIONS`. This is a verified existing broken/incomplete route risk.
- Footer is static/config-driven and uses `constants/navigation.ts` and `constants/site.ts`.

## 4. Current Services section implementation

- Exact location: `components/sections/Services.tsx`.
- Exact data source: `SERVICES` in `data/services.ts`.
- Static: yes, no database or admin editing.
- Rendering: 3 responsive cards at 1/2/3 columns, with static ID/title/description and public-folder image.
- Animation: `Reveal`, `Stagger`, and `SplitReveal`/local CSS overlays.
- Category relationship: none. `ProjectType` enum (Residential, Commercial, Retail) is separate and does not represent these service cards.
- Dynamic categories would require changing this section if the intent is for category cards to replace or augment static Services. Category cover images would need new database/admin data and a category query.

## 5. Current Featured Projects implementation

- Exact section: `components/sections/FeaturedProjects.tsx`.
- Exact query: `getFeaturedProjects()` in `action/project/queries.ts`.
- Exact card: `components/FeaturedProjectCard.tsx`.
- `getFeaturedProjects()` prioritizes published records and up to 3 results, with featured records promoted.
- Projects have no category relation, slug link, or detail route. Cards display title, type, location, description, before/after images, and design focus.
- `Explore All Projects` in `components/sections/FeaturedProjects.tsx` links to `/projects`.
- Homepage omission: `<Projects />` is commented out in `app/page.tsx`.
- Location page: `app/[location]/page.tsx` does render `<Projects />`, so the Featured Projects section is currently active on location pages. It is not category-aware.

## 6. Existing Projects functionality

### Create
- `CreateProjectButton` opens `ProjectDialog`.
- `ProjectForm` initializes Zod-backed React Hook Form defaults and calls `createProject()`.
- `createProject()` validates with `ProjectSchema`, generates a unique project slug, creates the Prisma record, and revalidates `/admin` and `/projects`.

### Edit
- `ProjectRow` opens `ProjectDialog` in edit mode.
- `updateProject()` validates the form, finds the existing project, updates fields, and revalidates `/admin`, `/projects`, and `/projects/{slug}`.
- The project title is not regenerated as the slug during updates. Existing slug remains unchanged.

### Delete
- `DeleteProjectDialog` calls `deleteProject()`.
- Before database deletion, the action attempts to destroy `beforeImageId` and `afterImageId` in Cloudinary; Cloudinary errors are logged but do not stop database deletion.
- Then `prisma.project.delete()` deletes the row and revalidates admin/projects/detail paths.

### Publish/unpublish
- `isPublished` is an editable boolean in `ProjectForm` and Prisma model.
- `getPublishedProjects()` filters `isPublished: true` for `/projects`.
- `getFeaturedProjects()` also filters to published projects.
- `getProjects()` returns all records for admin.
- Unpublished project URLs are not currently reachable because no project detail route exists; however server actions/queries expose `getProject()` and `getProjectBySlug()` without publication checks.

### Images
- Exactly two image fields: `beforeImage` and `beforeImageId`, and `afterImage` and `afterImageId`.
- Uploaded through `UploadField` into `/api/upload` with type `project-image` and Cloudinary folder `straightline/projects`.
- There is no project image gallery model or admin multi-image list.
- Editing an existing image does not delete the previous Cloudinary public ID. Removing or replacing through the form only updates form values; old assets can become orphaned.

### Retrieval/display
- `/admin`: `getProjects()` loads all projects in display order and creation date order.
- `/projects`: `getPublishedProjects()` loads published projects and renders `FeaturedProjectCard` cards in sequence.
- Homepage/location featured sections: `getFeaturedProjects()` loads only published projects and chooses up to 3.
- The project `slug` is stored and shown in admin, but there is no public detail route consuming it.
- `getProjectBySlug()` exists in `action/project/queries.ts` but is unused.

### Slug behavior
- `generateProjectSlug()` in `action/project/slug.ts` converts text to lowercase ASCII, replaces non-alphanumeric runs with hyphens, and adds `-2`, `-3`, etc. on collision.
- Creation-only generation. Update does not rename or regenerate slug.

## 7. Admin dashboard implementation

- `/admin` is a direct public route: `app/admin/page.tsx` calls `getProjects()` and passes `Project[]` to `AdminClient`.
- `AdminClient` maintains search state and filters title/location in the browser.
- `AdminHeader` renders search and `CreateProjectButton`.
- `ProjectsTable` and `ProjectRow` provide thumbnail, title/slug, type, location, publish status, update date, edit, and delete.
- `ProjectForm` sections include basic information, publish/featured/display settings, content, and before/after images.
- Publish/featured/display controls are in one form; no dedicated status action is separate.
- Validation is Zod on both form submit and server action parse.
- Server action failures are returned as `{ success, message }` and displayed with form/root or delete-dialog inline errors.
- No category management page, category table, category form, category slug helper, category query/action, or category badge exists.
- No reusable navigation/layout is present specifically for an admin dashboard; the global website navbar/footer still surrounds `/admin` because `app/layout.tsx` is shared.
- No authorization is present.

## 8. Prisma database schema and relationships

### ProjectType
- Enum `RESIDENTIAL`, `COMMERCIAL`, `RETAIL` in `prisma/schema.prisma`.
- Used as a project categorization field, but is not a database relation to a reusable category model. It is enum-driven and cannot be created/edited dynamically by admins.

### Project
- Fields: `id`, `title`, `slug`, `description`, `location`, `type`, `designFocus`, `beforeImage`, `beforeImageId`, `afterImage`, `afterImageId`, `featured`, `displayOrder`, `isPublished`, `createdAt`, `updatedAt`.
- Unique: `slug`.
- Existing indexes: `slug`, `type`, `featured`, `displayOrder`, `isPublished`.
- No category foreign key, no ProjectImage relation, no User relation, and no category model.

### Missing models
- No `Category`/`ProjectCategory` model.
- No `ProjectImage` model.
- No `User`, `Admin`, role, or session model.
- No Service model.

### Can the current structure support multiple project categories?
- **No dynamic category support.** It can only store a fixed enum `type` and two image strings.
- It has no admin-created category title/description/slug/cover/status/order, and no category relation.
- Smallest suitable schema change:

```prisma
model Category {
  id          String    @id @default(cuid())
  title       String
  slug        String    @unique
  description String    @db.Text
  coverImage  String
  coverImageId String
  isActive    Boolean   @default(true)
  displayOrder Int      @default(0)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  projects    Project[]

  @@index([isActive])
  @@index([displayOrder])
  @@index([slug])
}
```

- Add to `Project`:

```prisma
categoryId String?
category   Category? @relation(fields: [categoryId], references: [id], onDelete: SetNull)

@@index([categoryId])
```

This one-category-per-project, many-projects-to-one-category model is the smallest compatibility-preserving change. Keep `type` for backward compatibility initially; eventually migrate it or remove it only after UI/query migration.

If a project may belong to more than one category, add an explicit join model:

```prisma
model ProjectCategory {
  projectId  String
  categoryId String

  project  Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  category Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)

  @@id([projectId, categoryId])
  @@index([categoryId])
}
```

For multiple gallery images while preserving the current before/after fields:

```prisma
model ProjectImage {
  id        String  @id @default(cuid())
  projectId String
  url       String
  publicId  String
  alt       String?
  displayOrder Int   @default(0)

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@index([projectId, displayOrder])
}
```

## 9. Image upload/storage implementation

- Cloudinary is configured in `lib/upload/cloudinary.ts` using `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
- `uploadToCloudinary()` in `lib/upload/upload.ts` uses `cloudinary.uploader.upload_stream` and stores `secure_url` plus `public_id`.
- `POST /api/upload` in `app/api/upload/route.ts` validates upload type, MIME type, and 5 MB max size.
- The current `project-image` config uploads into `straightline/projects`.
- `useUpload.ts` provides XMLHttpRequest upload progress, timeout, cancellation, busy handling, and server/network error handling.
- `UploadField.tsx` creates a local preview, validates, auto-uploads on file selection, and exposes only `{ url, publicId }` to the form.
- Project deletion calls `deleteFromCloudinary()` with each stored public ID.
- Replacing a project image in edit mode does not delete the old public ID, and removal from the form also does not immediately delete the asset.
- Upload API is publicly callable and not coupled to admin authorization.
- Next Image optimization supports AVIF/WebP; Cloudinary URLs and public-path images use `next/image` with responsive `sizes` and priorities. The Next config allows `res.cloudinary.com` and disables SVG delivery.
- Category cover images can reuse `UploadField`, `useUpload`, `/api/upload`, and `deleteFromCloudinary`. Add a `category-cover` upload type/folder and category public-ID fields, or permit the existing `project-image` type. A dedicated category type is more auditable.
- The existing upload config only supports a single selected image per field and has `multiple?: boolean` in the type but no actual multi-upload implementation. It does not support reusable image-library/gallery behavior.

## 10. Existing routing and SEO

### Public routes
- `/` — homepage.
- `/projects` — all published projects.
- `/{location}` — static generated location pages.
- `/privacy-policy`, `/terms-and-conditions` — static content routes.
- `/admin` — project admin, no auth guard.
- `/api/upload` — upload endpoint.
- No project detail route.

### Dynamic location routing
- `app/[location]/page.tsx` is one-segment dynamic route. It generates static params from `LOCATIONS` and returns `notFound()` for unknown keys.
- It is not currently competing with `/projects/{category}` because that is a nested route and would require `app/projects/[category]/page.tsx`.
- Dynamic category route can fit naturally as `app/projects/[category]/page.tsx`, while preserving `/projects` as the existing collection page.
- Avoid adding category slugs directly to `app/[location]/page.tsx` because they would mix location and project concerns and leave ambiguous routing/SEO behavior.
- Optional project detail route: `app/projects/[category]/[slug]/page.tsx` or `app/projects/[slug]/page.tsx`, but the current code has no detail implementation or sitemap entries.

### Metadata and structured data
- Root layout sets metadata base, title template, OpenGraph, Twitter, verification placeholders, robots, icon, and Organization/LocalBusiness/Website JSON-LD.
- Homepage defines canonical and rich homepage metadata.
- Location route dynamically generates title, description, canonical, OpenGraph, Twitter, robots, Location, FAQ, Review, and Breadcrumb JSON-LD.
- `/projects` has no exported `metadata` or project/category structured data.
- Project detail pages do not exist, so no per-project metadata or `CreativeWork`/`ImageGallery` schema exists.
- Dynamic category pages should use `generateMetadata()` with category title/description/cover, canonical `/projects/{slug}`, OpenGraph image, robots, and Breadcrumb/CollectionPage JSON-LD where appropriate.
- Dynamic project pages should use `generateMetadata()` and `generateStaticParams()` when a project route is implemented.

### Sitemap/canonical
- `app/sitemap.ts` includes `/`, `/projects`, privacy, terms, and static location canonical paths.
- It does not include projects or categories.
- `app/robots.ts` disallows `/admin`, `/api`, `/_next`, and `/studio`, although `/admin` is not actually protected; disallow only affects crawling, not access.
- `metadataBase` is `NEXT_PUBLIC_SITE_URL` fallback `http://localhost:3000`, so production environment configuration is necessary for correct canonical/OG URLs.

## 11. Reusable components and functions

### Reusable visual components
- `components/ui/Container.tsx`, `Section.tsx`, `SectionHeading.tsx`, `SectionLabel.tsx`.
- `components/ui/Reveal.tsx`, `Splitreveal.tsx`, `Stagger.tsx`, `ImageReveal.tsx`.
- `components/ui/Logo.tsx`, `Button.tsx`, `badge.tsx`, `dialog.tsx`, `form.tsx`, `input.tsx`, `select.tsx`, `table.tsx`, `textarea.tsx`.
- `components/CustomButton.tsx` — shared link/button CTA.
- `components/BeforeAfter.tsx` — image comparison presentation.
- `components/FeaturedProjectCard.tsx` — project card content and before/after presentation.
- `components/ProjectMeta.tsx` — project metadata layout.
- `components/upload/*` — reusable single-image upload pipeline.

### Reusable data/functions
- `getPublishedProjects()`, `getFeaturedProjects()`, `getProjects()`, `getProject()`, `getProjectBySlug()` in `action/project/queries.ts`.
- `createProject()`, `updateProject()`, `deleteProject()` in `action/project/action.ts`.
- `generateProjectSlug()` in `action/project/slug.ts`.
- `uploadToCloudinary()` and `deleteFromCloudinary()` in `lib/upload/upload.ts`.
- `ProjectSchema` in `lib/validations/project.ts`.
- `buildFaqSchema()`, `buildLocalBusinessSchema()`, `buildOrganizationSchema()`, `buildLocationSchema()`, breadcrumb/review/builders in `lib/schema.ts`.
- `NAV_LINKS_LEFT`, `MOBILE_NAV_LINKS`, `COMPANY_LINKS` in `constants/navigation.ts`.
- `siteConfig` in `constants/site.ts`.

## 12. Files that would need modification for dynamic categories

The following is an implementation-oriented list, not a change made here.

### Database and validation
- `prisma/schema.prisma` — add `Category`, category relation, and possibly `ProjectImage`/join model.
- `lib/validations/project.ts` — add category ID/slug fields and validation.
- New category validation file under `lib/validations/` (not present today).

### Server queries/actions
- `action/project/queries.ts` — include category relation and add published category/category-project queries.
- `action/project/action.ts` — accept category assignment and revalidate category routes after create/update/delete/publish changes.
- `action/project/slug.ts` — extend or create a category slug generator; category project slug logic can remain separate.
- New `action/category/queries.ts` and `action/category/action.ts` under `action/` for category CRUD and active-category reads.

### Admin
- `app/admin/page.tsx` and `AdminClient.tsx` — add category navigation/state or category data.
- `app/admin/ProjectForm.tsx` — replace or supplement fixed enum UI with dynamic category selection.
- `app/admin/ProjectDialog.tsx` — receive category options if needed.
- `app/admin/ProjectsTable.tsx` / `ProjectRow.tsx` — optionally show category names.
- New category admin components under `app/admin/` for list/create/edit/delete and cover upload.
- `components/CreateProjectButton.tsx` may need category data passed or loaded internally.
- `app/admin/AdminHeader.tsx` may need tabs/navigation for Projects and Categories.

### Homepage/public pages
- `components/sections/Services.tsx` — decide whether category cards replace static service cards or remain independent.
- `components/sections/FeaturedProjects.tsx` — category-aware rendering or category section could be added.
- `app/page.tsx` — either un-comment and update Featured Projects or add category cards.
- `app/projects/page.tsx` — list active categories and/or all published projects.
- New `app/projects/[category]/page.tsx` — category listing route.
- Optional new `app/projects/[category]/[slug]/page.tsx` or `app/projects/[slug]/page.tsx` — project details.
- `app/[location]/page.tsx` — likely no category route change is required, only reuse category-aware project components as needed.

### Upload
- `lib/upload/upload-config.ts` and `upload-types.ts` — add category-cover type/config if a dedicated folder/type is preferred.
- `app/api/upload/route.ts` — update only if authorization or a new folder/type policy is added; existing upload infrastructure can accept a new type.
- Category form should reuse `components/upload/UploadField.tsx` and `lib/upload/useUpload.ts`.
- `action/category/action.ts` should use `deleteFromCloudinary()` for cover deletion/replacement behavior.

### Routing/SEO/navigation
- `app/sitemap.ts` — add active category routes and optional project detail routes.
- `lib/schema.ts` — add category collection and project detail schema builders if needed.
- `constants/navigation.ts` — add category navigation only if category links are desired in global nav/footer.
- `next.config.ts` — no change required unless category cover image domains differ.

## 13. Proposed database changes

### Minimum one-category-per-project design
- Add `Category` model with title, slug, description, cover URL/public ID, active status, display order, timestamps, and `projects` relation.
- Add nullable `categoryId` to `Project` and a relation to `Category` with `onDelete: SetNull` for backward-safe category deletion.
- Keep the existing `ProjectType` enum temporarily. It can coexist as legacy data while category migration occurs.
- Add unique slug and indexes for category slug, active status, display order, and project category ID.
- Category deletion behavior: set project `categoryId` to null, not cascade-delete projects.

### Optional many-to-many design
- Use `ProjectCategory` join table if projects can appear in TV Units and Hall Room simultaneously.
- The join table should cascade both relation deletions.
- Choose this only if real content requirements support multiple categories; one category relation is smaller and simpler.

### Multiple project images
- Add `ProjectImage` model if gallery support is required.
- Keep `beforeImage`/`afterImage` initially for backward compatibility, or migrate existing before/after assets into the gallery and remove old fields in a later breaking migration.
- Store URL and public ID, optional alt text, and display order.

### Backward compatibility
- Generate category records for existing type values if the enum is migrated: Residential, Commercial, Retail.
- Assign existing projects to matching categories only by a confirmed migration rule.
- Do not set `categoryId` required until every existing project has been assigned or an intentional uncategorized state is designed.

## 14. Proposed implementation architecture

### Category route architecture
- Keep `/projects` as the all-published-projects collection.
- Add `/projects/[category]` for category collection pages.
- Use `category.slug` to resolve active categories only in public queries.
- Slugs/examples: `tv-units`, `hall-room`; route should be generated only for active categories unless inactive categories are intentionally previewable to admins.
- Do not implement category route as a top-level `[location]` page.
- Preserve existing `/projects` route and existing project card rendering.

### Category admin architecture
- Add category CRUD server actions and Zod schemas.
- Add category list/table and create/edit dialog under `app/admin/`.
- Category form fields: title, slug, description, cover image URL/public ID, active checkbox/status, display order.
- Category slug should be generated from title on create and uniqueness-checked or collision-suffixed consistently. Optionally prevent public slug changes unless an explicit redirect strategy exists.
- Project form should offer dynamic active categories and save `categoryId`/join IDs.

### Query architecture
- Public category query filters `isActive: true` and includes only published projects.
- Public project query should always include `isPublished: true`.
- Admin category query includes inactive categories.
- Revalidate `/projects`, `/projects/[slug]`, `/admin`, `/`, sitemap-dependent routes, and category routes after category/project mutation.
- Add indexes for public category lookups and category/project filtering.

### Image architecture
- Add `category-cover` upload type with folder `straightline/categories` and a 5 MB limit matching projects.
- Store category cover URL/public ID in Prisma.
- Delete/release old cover only after successful replacement or category deletion, not merely on client field removal.
- Add a project gallery model and repeated `UploadField` behavior if true multiple images are required.

## 15. Potential risks and backward-compatibility concerns

### Security
- Critical: `/admin` has no authentication or authorization. Any visitor can load project data and use client-visible server actions.
- Critical for public upload route: `/api/upload` is unauthenticated and can receive files directly.
- Server actions and upload endpoints need authentication/authorization when categories are added; category mutation must not rely only on UI visibility.
- Public unpublished project lookup functions should enforce `isPublished: true` even if no detail route currently exists.
- Slug uniqueness must remain database enforced and collision checked under concurrency; the current loop is race-prone even though `slug` is unique. Category slugs need a database unique constraint and transaction-safe generation.

### Data and deletion
- Deleting a category could accidentally orphan or cascade-delete projects if relation configuration is wrong. Recommend `SetNull` for one-category-per-project until migration is complete.
- Image public IDs must be deleted consistently. The current update flow does not release replaced images.
- Cloudinary deletion failures are logged and still permit database deletion, potentially creating unreachable assets but not broken DB state.
- A category cover deletion, project deletion, and project image deletion should use a centralized cleanup/transaction strategy.

### Routing
- `/projects/[category]` is compatible with `/projects` and `/projects/[slug]`, but Next.js route static/dynamic conflict depends on choosing the exact detail pattern.
- If detail routes use `/projects/{slug}` and category routes use `/projects/{category}`, both can collide because they occupy the same segment depth. Resolve with `app/projects/[category]/[slug]` or reserve and validate category slugs distinctly.
- `/contact` currently appears broken because no contact route exists. Dynamic category implementation must not mistake or generate a top-level `/contact` conflict.
- Dynamic category routes may overlap `app/[location]/page.tsx` only if category routes are later placed top-level; nested routes avoid this.

### SEO
- Category deletion or slug renaming needs redirects to prevent 404/canonical loss.
- Existing `/projects` route metadata and sitemap entries need enhancement.
- Adding category and project routes requires sitemap entries for active/published content and no-index handling for inactive/unpublished records.
- Location canonical paths and category routes need distinct breadcrumb/structured-data types.

### Performance
- `getFeaturedProjects()` currently retrieves all published projects and filters in application code. As project volume grows, query only three featured records and then fill in at DB level.
- `/projects` is a server component that currently loads full project records, more than a card-only projection would need.
- Add `select`/projection to category/project queries rather than loading text/image IDs unnecessarily.
- Upload and project-image handling are client-heavy but no confirmed heavy upload issues beyond public endpoint and missing auth.

### UI/backward compatibility
- The `ProjectType` enum is separate from dynamic categories. Do not silently remove it until existing project records, filters, badges, and migrations are handled.
- Services remain static; category cards may duplicate existing services unless navigation/content intent is clarified.
- The homepage currently hides Featured Projects. Dynamic category work may require explicit choice whether category cards appear on `/`, `/projects`, or both.
- Location pages currently display featured projects with no category filter. They may need category-aware copy but can continue rendering existing projects until category routing is complete.

## 16. Questions or missing information

1. Should each project belong to exactly one category, or can it belong to multiple categories (for example, one project could appear under both TV Units and Hall Room)?
2. Are `/projects/tv-units` and `/projects/hall-room` intended to be category pages only, or should category routes also lead to project detail pages such as `/projects/tv-units/project-slug`?
3. Should categories replace or supplement the static `ProjectType` enum (`RESIDENTIAL`, `COMMERCIAL`, `RETAIL`)?
4. Should existing static Services cards become category cards, remain independent, or use categories as their content source?
5. Should category cover images be managed by existing project-upload UI or a dedicated category upload workflow/folder?
6. How should category deletion behave: keep projects uncategorized, block deletion until reassigned, or require reassignment in the dialog?
7. Should category slugs be immutable after publication, or should category renames retain automatic redirects?
8. Should category pages include inactive-category previews for admins?
9. Are multiple project images required, or are the existing Before/After images the complete intended project gallery model?
10. What authentication provider or session mechanism is intended for `/admin` and upload mutations? None exists in the verified codebase.
11. Should `/projects` list category cards instead of projects, and should it retain a separate all-project view?
12. Should the Featured Projects section be restored on `/` as part of the dynamic category implementation?
13. Is `/contact` intended to exist, or should existing CTA links be changed to WhatsApp/telephone only?
14. Is there an existing production database migration policy, and is category migration to existing project type values expected?
15. Are SEO redirects and sitemap/indexing rules already managed outside Next.js (for example, Vercel or an external CMS)?
