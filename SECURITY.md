# Security Policy

## Scope of This Public Portfolio Repository
This repository is a sanitized public portfolio showcase of the **Pro Realtors** web application. To protect the live production environment (`https://prorealtors.lk`) and client business data:

- Production database migrations, exact Row Level Security (RLS) policy SQL, storage policies, and server-side Edge Functions are intentionally excluded and maintained in a separate private repository.
- No production credentials, API keys, project identifiers, internal admin routes, customer records, or real property listings are stored in this repository.
- Local development defaults to fictional sample listings when no development backend environment variables are configured.

## Production Security Architecture (Overview)
- **Least-Privilege Browser Client:** The browser only holds a public client key; privileged administrative operations and transactional email dispatch run exclusively on the server using server-side secrets.
- **Database-Enforced Authorization:** Role checks are enforced at the database layer via PostgreSQL Row Level Security (RLS) backed by a dedicated role table, rather than relying solely on client-side route guards.
- **Data Privacy:** Buyer inquiries and digitally signed owner agreements are write-only for public visitors and readable only by authenticated staff accounts.

## Reporting a Vulnerability
If you discover a security concern related to this codebase or the live platform, please report it privately to the repository owner rather than opening a public GitHub issue.
