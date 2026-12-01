# Vercel Analytics Integration Design

## Objective

Initialize Vercel Web Analytics in the Angular application according to Vercel's
`other` framework quickstart.

## Problem

The local changes already add `@vercel/analytics` and import its `inject` function
in `src/app/app.config.ts`, but do not call it. That config is shared by browser
and server bootstraps, and its existing Angular `inject` import uses the same
identifier.

## Design

Import `inject` from `@vercel/analytics` in `src/main.ts` and call it once before
`bootstrapApplication`. This file is the browser entry point, so initialization
stays client-only and does not run during SSR. Remove the unused Vercel import
from `src/app/app.config.ts`; retain Angular's `inject` import and all existing
providers.

Vercel's generic `inject()` integration does not provide route-change tracking.
This change does not add custom events, route tracking, dashboard configuration,
or deployment steps.

## Scope and constraints

- Keep the existing local dependency edits; do not modify unrelated package
  manager or Angular tooling changes.
- Keep server bootstrap and shared application providers unchanged.
- Do not call analytics initialization from both bootstrap paths.
- The Vercel dashboard must have Web Analytics enabled for deployed data to be
  collected; that setup is outside this code change.

## Acceptance criteria

- The browser entry point calls Vercel's `inject()` exactly once before Angular
  bootstrap.
- The server entry point does not import or call Vercel's `inject()`.
- Angular's dependency-injection `inject` remains unchanged in app config.
- The project builds and the existing SSR verification still passes.
