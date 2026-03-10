# Next.js Migration & Code Cleanup - Requirements

## Overview
Migrate the current Vite + React application to Next.js 14+ (App Router) and remove all redundant documentation files to create a clean, production-ready codebase.

## Goals
1. **Clean up redundant files** - Remove all temporary fix documentation
2. **Migrate to Next.js** - Modern App Router with Server Components
3. **Maintain functionality** - All features work identically
4. **Improve performance** - Leverage Next.js optimizations
5. **Simplify structure** - Cleaner, more maintainable codebase

---

## Phase 1: Cleanup Redundant Files

### Files to DELETE (Documentation/Fix Files)
```
Root directory cleanup:
- START_HERE.md
- FINAL_FIX.sql
- THIS_WILL_WORK.md
- ULTIMATE_FIX.sql
- BULLETPROOF_FIX.sql
- COMPLETE_SETUP_GUIDE.md
- COMPREHENSIVE_FIX.sql
- RUN_THIS_TO_ALIGN_DATABASE.md
- NAMING_CONVENTION_FIX.md
- TERMS_DISPUTE_SYSTEM_FIX.md
- ALIGN_DATABASE_WITH_CODE.sql
- COMPLETE_ALIGNMENT_SUMMARY.md
- DELIVERABLES_INDEX.md
- FINAL_VERIFICATION_CHECKLIST.md
- SCOPE_ACCEPTANCE_DIAGRAM.md
- IMPLEMENTATION_COMPLETE.md
- TEST_SCOPE_ACCEPTANCE.md
- TEST_CHECKLIST.md
- COMPLETE_FIX_GUIDE.md
- FIX_DATA_DISPLAY_FINAL.md
- CLEAR_CACHE_AND_TEST.md
- FIX_DATA_DISPLAY.md
- SAFE_DATABASE_FIX.sql
- COMPLETE_DATABASE_FIX.sql
- EMERGENCY_DEBUG.md
- DEBUG_CHECKLIST.md
- APPLY_FIX_NOW.md
- README_FIX_SUMMARY.md
- URGENT_FIX_STEPS.md
- APPLY_DATABASE_FIX.sql
- DATABASE_FIX_INSTRUCTIONS.md
- ALTERNATIVE_EMAIL_SOLUTION.md
- APPLY_DATABASE_FIX.sql
- BULLETPROOF_FIX.sql
- CANT_CREATE_PROJECT_FIX.md
- CLERK_MIGRATION.sql
- CLIENT_PORTAL_SETUP.md
- COMPLETE_DATABASE_FIX.sql
- COMPLETE_FIX.sql
- CONTRACTS_FIX.md
- CREATE_MISSING_TABLES.sql
- DATABASE_FIX_INSTRUCTIONS.md
- DEBUG_PROJECT_DATA.md
- DEPLOY_EMAIL_FUNCTION.md
- DEPLOY_VIA_DASHBOARD.md
- DO_THIS_NOW.md
- DROP_ALL_POLICIES.sql
- EMERGENCY_FIX.md
- ENABLE_BASIC_RLS.sql
- FINAL_INSTRUCTIONS.md
- FIX_ALL_UUIDS.sql
- FIX_CLIENT_PORTAL_ACCESS.md
- FIX_CORS_AND_DEPLOY.md
- FIX_DELETE_FUNCTIONS_FINAL.sql
- FIX_OTP_EMAILS.md
- FIX_PIPELINES_RLS.sql
- FIX_PROJECT_TERMS_ERROR.md
- FIX_STATUS_CONSTRAINT.sql
- FIX_TERMS_DISPUTES_COLUMN.sql
- INFINITE_LOOP_FIX.md
- MINIMAL_FIX.sql
- NUCLEAR_FIX.sql
- NUCLEAR_PIPELINES_FIX.sql
- PROJECT_TERMS_MIGRATION.sql
- QUICK_FIX_CHECKLIST.md
- QUICK_FIX_NOW.sql
- RECREATE_DELETE_FUNCTIONS.sql
- REMOVE_ALL_RLS.sql
- RESEND_SETUP.md
- RUN_THIS_DIAGNOSTIC.js
- RUN_THIS_FINAL.md
- RUN_THIS_NOW.md
- SAFE_UUID_FIX.sql
- SCOPE_ACCEPTANCE_QUICK_REF.md
- SCOPE_ACCEPTANCE_SYSTEM.md
- SETUP_EMAILJS.md
- SETUP_OTP_EMAIL.md
- SIMPLE_CHECK.md
- SIMPLE_FIX.sql
- SOLUTION_SUMMARY.md
- START_HERE_FIX.md
- TWO_PARTY_ACCEPTANCE_SYSTEM.md
- USE_THIS_ONE.md
- VERIFY_SCOPE_ACCEPTANCE_SCHEMA.sql
- deploy-edge-function.sh
- setup-otp-emails.sh
```

### Files to KEEP
```
Essential documentation:
- README.md (update for Next.js)
- DATABASE_SCHEMA_REFERENCE.md (useful reference)
- COMPLETE_DATABASE_ALIGNMENT.sql (final migration script)

Configuration:
- .env
- .gitignore
- package.json (will be updated)
- tsconfig.json (will be updated)
- components.json (shadcn config)
- tailwind.config.ts
- postcss.config.js

Source code:
- src/* (will be migrated to Next.js structure)
- supabase/* (keep all)
- public/* (keep all)
```

---

## Phase 2: Next.js Migration

### Current Structure (Vite + React Router)
```
src/
├── pages/           # React Router pages
├── components/      # React components
├── hooks/           # Custom hooks
├── integrations/    # Supabase client
├── lib/             # Utilities
├── main.tsx         # Entry point
└── App.tsx          # Router setup
```

### New Structure (Next.js App Router)
```
app/
├── (auth)/
│   ├── login/
│   │   └── page.tsx
│   ├── signup/
│   │   └── page.tsx
│   └── reset-password/
│       └── page.tsx
├── (dashboard)/
│   ├── dashboard/
│   │   └── page.tsx
│   ├── project/
│   │   └── [id]/
│   │       └── page.tsx
│   ├── workers/
│   │   └── page.tsx
│   └── invoices/
│       └── page.tsx
├── client/
│   └── [shareableUrl]/
│       └── page.tsx
├── api/
│   └── (routes as needed)
├── layout.tsx       # Root layout
├── page.tsx         # Landing page
└── not-found.tsx    # 404 page

components/          # Shared components (unchanged)
hooks/               # Custom hooks (unchanged)
lib/                 # Utilities (unchanged)
integrations/        # Supabase (unchanged)
```

### Key Changes

#### 1. Routing
- **Before**: React Router with `<Route>` components
- **After**: File-based routing with App Router
- **Migration**: Convert each route to a page.tsx file

#### 2. Data Fetching
- **Before**: Client-side only with React Query
- **After**: Server Components where possible, Client Components for interactivity
- **Keep**: React Query for client-side mutations and real-time updates

#### 3. Authentication
- **Before**: Client-side Clerk checks
- **After**: Middleware for protected routes + client-side checks
- **Add**: `middleware.ts` for route protection

#### 4. API Routes
- **Before**: Direct Supabase calls from client
- **After**: Keep direct calls (Supabase supports this), optionally add API routes for sensitive operations

#### 5. Environment Variables
- **Before**: `VITE_` prefix
- **After**: `NEXT_PUBLIC_` prefix for client-side vars

---

## Phase 3: File-by-File Migration Plan

### Step 1: Setup Next.js Project Structure
```bash
# Install Next.js dependencies
npm install next@latest react@latest react-dom@latest
npm install -D @types/node

# Remove Vite dependencies
npm uninstall vite @vitejs/plugin-react

# Update scripts in package.json
```

### Step 2: Create Next.js Configuration
- `next.config.js` - Configure for Supabase, Clerk
- `middleware.ts` - Auth protection
- `app/layout.tsx` - Root layout with providers
- `app/page.tsx` - Landing page

### Step 3: Migrate Pages
Priority order:
1. Landing page (`/`)
2. Auth pages (`/login`, `/signup`, `/reset-password`)
3. Dashboard (`/dashboard`)
4. Project Editor (`/project/[id]`)
5. Client Portal (`/client/[shareableUrl]`)
6. Workers (`/workers`)
7. Invoices (`/invoices`)

### Step 4: Update Components
- Mark interactive components with `'use client'`
- Keep pure display components as Server Components
- Update imports from `@/` paths

### Step 5: Update Hooks
- Add `'use client'` to all custom hooks
- No other changes needed

### Step 6: Update Configuration Files
- `tsconfig.json` - Next.js paths
- `tailwind.config.ts` - Update content paths
- `.env` - Rename variables

---

## Phase 4: Testing & Verification

### Functionality Checklist
- [ ] Landing page loads
- [ ] Authentication (login/signup/logout)
- [ ] Dashboard displays projects
- [ ] Create new project
- [ ] Edit project details
- [ ] Add/edit/delete scope items
- [ ] Two-party scope acceptance
- [ ] Terms creation and disputes
- [ ] Client portal access (OTP)
- [ ] Client can view and accept scope
- [ ] Email notifications work
- [ ] Pipeline projects work
- [ ] Worker assignments work
- [ ] All project types function correctly

### Performance Improvements
- [ ] Initial page load faster
- [ ] Better SEO (Server Components)
- [ ] Optimized images (next/image)
- [ ] Better code splitting
- [ ] Reduced bundle size

---

## Phase 5: Deployment Updates

### Vercel Configuration
```json
{
  "buildCommand": "next build",
  "outputDirectory": ".next",
  "framework": "nextjs"
}
```

### Environment Variables
Update all `VITE_` to `NEXT_PUBLIC_` in Vercel dashboard

---

## Migration Risks & Mitigation

### Risk 1: Breaking Changes
**Mitigation**: Migrate incrementally, test each page

### Risk 2: Client/Server Component Confusion
**Mitigation**: Clear `'use client'` directives, understand boundaries

### Risk 3: Routing Issues
**Mitigation**: Test all routes, use Next.js Link component

### Risk 4: Build Errors
**Mitigation**: Fix TypeScript errors incrementally

---

## Success Criteria

1. ✅ All redundant documentation files removed
2. ✅ Application runs on Next.js
3. ✅ All features work identically
4. ✅ No console errors
5. ✅ Faster page loads
6. ✅ Clean, maintainable codebase
7. ✅ Successful deployment to Vercel

---

## Estimated Effort

- **Cleanup**: 30 minutes
- **Next.js Setup**: 1 hour
- **Page Migration**: 4-6 hours
- **Component Updates**: 2-3 hours
- **Testing**: 2-3 hours
- **Deployment**: 1 hour

**Total**: 10-14 hours

---

## Out of Scope

- Database changes (already aligned)
- New features
- UI redesign
- Performance optimization beyond Next.js defaults

---

## Notes

- Keep all Supabase migrations
- Keep all Edge Functions
- Maintain Clerk authentication
- Preserve all business logic
- No breaking changes to user experience
