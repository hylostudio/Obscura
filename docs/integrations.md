# Integrations

## React / Vite / TypeScript

```tsx
import { useEffect } from 'react';
import { installProtection } from '@hylostudio/obscura/browser';
export function Protection() {
  useEffect(() => installProtection({message: "My pages can't be saved", background:'#1f2a4d'}), []);
  return null;
}
```

Mount once. For Next.js put `'use client';` at the top. Do not also load s.js. The browser API is SSR-safe.

## Next.js middleware

```ts
import { NextResponse, type NextRequest } from 'next/server';
import { createGuard } from '@hylostudio/obscura';
const guard = createGuard({brand:'My site', excludedPaths:['/api/auth/callback']});
export function middleware(req: NextRequest) {
  const blocked = guard.response(req);
  if (blocked) return blocked;
  const res = NextResponse.next();
  for (const [k,v] of Object.entries(guard.headers)) res.headers.set(k,v);
  return res;
}
export const config = {matcher:['/((?!robots.txt).*)']};
```

Merge into existing middleware rather than replacing auth/CSP logic. Preserve existing X-Robots-Tag directives by merging values. On Next.js versions using proxy.ts, adapt the export to the installed version. For strict CSP, serve s.js externally with the required nonce or use your existing client bundle; inline toast styles may require CSP accommodation. Never weaken CSP globally for this feature.

## Express

```js
import { createGuard } from '@hylostudio/obscura';
const guard = createGuard({brand:'My site'});
app.use(guard.middleware);
```

If existing response headers contain robots restrictions, merge them rather than overwrite. Keep authentication independent.

## Cloudflare Worker

```js
import { createGuard } from '@hylostudio/obscura';
const guard = createGuard();
export default {async fetch(request) {
  const blocked = guard.response(request);
  if (blocked) return blocked;
  const origin = await fetch(request);
  const headers = new Headers(origin.headers);
  for (const [k,v] of Object.entries(guard.headers)) {
    if(k.toLowerCase()==='x-robots-tag' && headers.has(k)) headers.append(k,v);
    else headers.set(k,v);
  }
  return new Response(origin.body,{status:origin.status,statusText:origin.statusText,headers});
}};
```

Use a properly configured Worker route and test origin routing. Static-only hosts need edge rules or a Worker for enforcement; s.js cannot stop HTTP downloads.
