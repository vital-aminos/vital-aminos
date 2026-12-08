# Security changes, December 2026

A record of the security fixes made to this project.

## 1. Admin pages check permissions themselves

**Problem:** only the admin layout checked for admin rights. In Next.js a layout check does not protect the pages under it, so page content could reach someone who is not an admin.

**Fix:** every page under `src/app/(site)/admin/` now calls `await requireAdmin()` before loading anything.

**Rule going forward:** any new admin page must call `requireAdmin()` itself. Server actions must also do their own check.

## 2. Sign-in redirects stay on this site

**Problem:** the `callbackUrl` value on `/sign-in` could send a signed-in user to another website.

**Fix:** `src/lib/safe-redirect.ts` accepts only paths on this site. Anything else goes to the home page. Tests are in `src/lib/safe-redirect.test.ts`.

## 3. COA links must use HTTPS

**Problem:** the product form accepted any type of URL as a COA link.

**Fix:** `src/actions/items.ts` now requires `https://`. A product with an older `http://` link must be updated before it can be saved.

## 4. Package updates

| Package | Before | After |
| --- | --- | --- |
| `next` | 16.3.4 | 16.5.1 |
| `eslint-config-next` | 16.3.4 | 16.5.1 |
| `prisma`, `@prisma/client`, `@prisma/adapter-pg` | 7.10.0 | 7.10.1 |
| `zod` | 4.6.2 | 4.6.7 |
| `sharp` (indirect) | 0.35.4 | 0.35.6 |

Other indirect packages were updated with `npm audit fix`.

`npm audit fix --force` was **not** run, because it would downgrade Prisma to an older major version. Run `npm audit` from time to time to check for new advisories.

## How the changes were checked

- Type check, lint, production build and unit tests passed.
- The admin page problem and its fix were reproduced in a separate test app with fake data.
- Signed-in admin screens were not tested automatically. Check them by hand after deploying.

Run the tests with:

```
npx tsx --test src/lib/*.test.ts
```
