# Pro Realtors — Real Estate Platform (Public Portfolio Showcase)

**Live Production Site:** [https://prorealtors.lk](https://prorealtors.lk)

Pro Realtors is a full-stack real estate listing and agency management web application built for Colombo, Sri Lanka and its surrounding suburbs. This repository is a **sanitized public portfolio version** of the frontend application, prepared so recruiters and engineers can review the codebase and architecture without exposing production credentials, private database schemas, or confidential client data.

> **Security Note:** Production SQL migrations, Row Level Security (RLS) policy definitions, serverless Edge Functions, live property listings, and internal operational routes are intentionally withheld from this public repository and maintained privately to protect the live business application.

---

## 1. Purpose & Problem Solved

Local real estate agencies frequently manage property inventories, buyer leads, and owner marketing authorizations across disconnected spreadsheets, messaging apps, and paper forms. Pro Realtors consolidates these workflows into a single web platform:

- Prospective buyers and tenants can filter and search properties across 18 Colombo districts.
- Leads are captured directly against specific listings or general inquiries.
- Property owners can complete and digitally sign a property-acquiring authorization agreement online.
- Agency staff manage listings, inquiries, signed agreements, and staff accounts from a role-protected admin portal.

---

## 2. Key Features

- **Multi-Criteria Property Search & Filtering:** Filter by transaction type (Sale / Rent), property category (Apartments, Houses, Commercial, Lands), Colombo district, price bands (separate sale and rent ranges), and free-text search across titles, locations, and descriptions (`src/pages/Properties.tsx`, `src/components/PropertySearchBar.tsx`).
- **Property Detail Views:** Responsive image carousel (`src/components/PropertyImageCarousel.tsx`), amenity breakdowns, inquiry drawer/modal (`src/components/PropertyInquiryModal.tsx`), and status overlays (`SOLD` / `RENTED OUT`) driven by listing state (`src/components/SoldOverlay.tsx`).
- **Digital Property-Acquiring Agreement:** Interactive authorization form (`/agreement/:id?`) featuring structured owner/property inputs, numeric validation, dynamic commission terms, and an HTML5 Canvas signature pad supporting mouse, touch, and stylus pointer events (`src/pages/PropertyAcquiringAgreement.tsx`).
- **Lead Capture & Owner Submissions:** Dedicated inquiry (`/inquire/:id`), contact (`/contact`), and property submission (`/list-property`) workflows (`src/pages/Inquiry.tsx`, `src/pages/Contact.tsx`, `src/pages/ListProperty.tsx`).
- **Role-Protected Admin Portal:** Dashboard overview, property CRUD with multi-image management, inquiry triage, agreement review/print views, and staff account administration (`src/pages/admin/`).
- **SEO & Structured Data:** Per-page Open Graph and canonical meta tags (`src/components/SEOHead.tsx`), JSON-LD (`RealEstateAgent` and `WebSite` schemas in `index.html`), `robots.txt`, `llms.txt`, and a sitemap generation script (`scripts/generate-sitemap.ts`).
- **Local Demo Mode:** When backend environment variables are not configured, the storefront automatically falls back to fictional sample listings (`src/data/properties.ts`) so the UI can be explored locally without connecting to any database.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript 5, Vite 5 (SWC), React Router 6 |
| **Styling & UI** | Tailwind CSS 3, shadcn/ui (Radix UI primitives), Lucide icons, Sonner toasts |
| **Motion & Visuals** | Framer Motion, GSAP + ScrollTrigger, Lenis smooth scroll, Three.js / React Three Fiber |
| **Data & Forms** | TanStack Query v5, `@supabase/supabase-js`, React Hook Form, Zod |
| **Production Backend (Private)** | Supabase (PostgreSQL + RLS, Auth, Object Storage, Deno Edge Functions, queued transactional email) |
| **Tooling & Testing** | ESLint 9, Vitest, Testing Library, TypeScript |

---

## 4. System Architecture

```mermaid
flowchart LR
  User["Browser (React + TypeScript SPA)"]
  Demo["Local Demo Data (Fallback when unconfigured)"]
  API["Supabase API Gateway"]
  Auth["Supabase Auth (Email/Password)"]
  DB["PostgreSQL + Row Level Security"]
  Storage["Object Storage (Property Media)"]
  Functions["Serverless Edge Functions (Private)"]
  Mail["Transactional Email Queue & Worker (Private)"]

  User -->|Unconfigured local run| Demo
  User -->|HTTPS + Anon Key| API
  API --> Auth
  API --> DB
  API --> Storage
  User -->|Authenticated / Public Invoke| Functions
  Functions --> DB
  Functions --> Mail
```

In production, the React SPA communicates directly with the Supabase API using a least-privilege public key; PostgreSQL Row Level Security governs read/write access on every table. Privileged workflows (staff account provisioning and transactional email dispatch) execute exclusively in private server-side Edge Functions.

---

## 5. Project Directory Structure

```text
pro-realtors-portfolio/
├── public/                     # Static assets, robots.txt, llms.txt
├── scripts/
│   └── generate-sitemap.ts     # Build-time sitemap generator (env-driven)
├── src/
│   ├── assets/                 # Images, location visuals, status badges
│   ├── components/             # Layout, search bar, carousels, SEOHead, shadcn ui/
│   ├── data/
│   │   └── properties.ts       # Fictional sample listings for local demo mode
│   ├── hooks/
│   │   └── useProperties.ts    # TanStack Query hook with local demo fallback
│   ├── integrations/supabase/
│   │   └── client.ts           # Supabase client wrapper (safe env handling)
│   ├── lib/
│   │   ├── config.ts           # Non-secret runtime config (e.g., admin path)
│   │   └── utils.ts            # Shared styling and helper utilities
│   ├── pages/                  # Public pages (Index, Properties, PropertyDetails,
│   │                           # PropertyAcquiringAgreement, Contact, Inquiry, etc.)
│   ├── pages/admin/            # Role-guarded admin portal (AdminLayout, AdminLogin,
│   │                           # Dashboard, PropertiesManager, InquiriesManager,
│   │                           # AgreementsManager, AccountManager)
│   ├── test/                   # Vitest setup and test files
│   ├── App.tsx                 # Route table and global providers
│   └── main.tsx                # Application entry point
├── .env.example                # Safe environment variable template
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
└── vite.config.ts
```

---

## 6. Frontend Architecture

- **Routing (`src/App.tsx`):** Uses React Router v6 with public routes (`/`, `/properties`, `/property/:id`, `/inquire/:id`, `/list-property`, `/company`, `/contact`, `/agreement/:id?`) and nested admin routes mounted under a configurable `ADMIN_BASE_PATH` (`src/lib/config.ts`).
- **Server State (`src/hooks/useProperties.ts`):** Uses TanStack Query (`useQuery`) with a 5-minute `staleTime` to cache property listings across navigation. If `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are unset, the hook returns fictional demo listings so the storefront runs cleanly out of the box.
- **Component Architecture (`src/components/`):** Built on composable Radix UI / shadcn primitives (`src/components/ui/`) paired with domain components (`PropertySearchBar`, `PropertyImageCarousel`, `PropertyInquiryModal`, `SoldOverlay`, `SEOHead`).

---

## 7. Backend & Database Architecture (High-Level Overview)

To protect the live production database from schema reconnaissance, SQL migrations and Edge Function source files are kept in the private business repository. At a conceptual level, the production backend consists of:

- **Relational Data Model (PostgreSQL):** Separate domain entities for property listings, buyer/contact inquiries, digitally signed property-acquiring agreements, staff role assignments, and email delivery/suppression tracking.
- **Object Storage:** Public-read bucket for property listing photography, with write/delete permissions restricted to authenticated administrators.
- **Serverless Edge Functions (Deno):** Handle privileged operations that require server-side secrets — specifically super-admin user provisioning and asynchronous transactional email queuing/processing.

---

## 8. Authentication & Role-Based Access Control (RBAC)

- **Authentication:** Email/password authentication via Supabase Auth with session persistence in the browser.
- **Two-Layer Role Enforcement:**
  1. **UI Route Guard (`src/pages/admin/AdminLayout.tsx`):** Verifies the active session and checks assigned roles (`admin` or `super_admin`) before rendering any administrative view; unauthorized sessions are signed out and redirected.
  2. **Database-Level RLS (Production):** The backend independently validates roles on every query and mutation using a server-side role-checking function, ensuring client-side route guards are never the sole security boundary.
- **Public Write Isolation:** Public visitors can submit inquiries and signed agreements, while read/update/delete access to those records is restricted exclusively to authorized staff roles.

---

## 9. API Integrations & External Services

- **Supabase JS Client (`src/integrations/supabase/client.ts`):** Connects the SPA to the PostgreSQL REST API, Auth service, Storage, and Edge Functions.
- **Transactional Email (Production):** Triggered asynchronously on agreement submission via a private Edge Function and background queue worker.

---

## 10. Environment Variables & Configuration

See [`.env.example`](.env.example).

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | Optional (local demo) | Development Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Optional (local demo) | Development Supabase public/anon key |
| `VITE_ADMIN_PATH` | Optional | Base path for the admin portal (defaults to `/admin`) |
| `VITE_SITE_URL` | Optional | Canonical base URL for `scripts/generate-sitemap.ts` |

Never commit a real `.env` file or any `service_role` / private secret keys.

---

## 11. Local Installation & Development

### Prerequisites
- Node.js 18+ and npm

### Steps
```bash
# 1. Clone the repository
git clone https://github.com/Ridharshan514/Pro_Realtors.git
cd Pro_Realtors

# 2. Install dependencies
npm install

# 3. (Optional) Configure a separate development backend
# Skip this step to run the storefront in local demo mode with sample listings
cp .env.example .env

# 4. Start the development server (http://localhost:8080)
npm run dev
```

---

## 12. Build, Lint & Testing

```bash
# Production bundle build
npm run build

# Preview the built bundle locally
npm run preview

# Run ESLint
npm run lint

# Run unit tests (Vitest)
npm test

# Optional: generate public/sitemap.xml (static routes if backend env vars are unset)
npm run generate-sitemap
```

---

## 13. Security Considerations

See [SECURITY.md](SECURITY.md) for full details. Key safeguards in this portfolio repository:

- Zero production credentials, project IDs, or hardcoded API keys.
- Production database migrations, RLS SQL, and internal Edge Functions are excluded so the repository cannot be used to map or probe the live database.
- Real business contact information, live listings, and production admin routes have been sanitized or replaced with placeholders.
- Completely independent Git history — no commits, branches, or metadata were copied from the private business repository.

---

## 14. Future Improvements

- Expand Vitest coverage for property search filtering, commission term calculations, and admin role guards.
- Add end-to-end tests (Playwright) covering listing search, inquiry submission, and signature canvas validation.
- Wire a dedicated route for the existing `src/pages/Services.tsx` component.
- Add server-side rate limiting / CAPTCHA verification on public inquiry and agreement forms.

---

## Author & Development Notes

Developed by **Ridharshan** for Pro Realtors (initial scaffolding and iteration assisted by Lovable AI, with custom architecture, workflows, and security hardening).

## License

All rights reserved. See [LICENSE](LICENSE).
