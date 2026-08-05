# Veygrit Singapore address-candidate adapter

`@veygrit/address-adapter-sg` maps a Singapore OneMap search response into
field-level address candidates. It is a **candidate-only** library, not an
address-verification, delivery, recipient, or legal-service product.

The library has no network client and never accepts an API token. A production
caller must obtain its own OneMap token, review the provider's current terms,
send address text only after explicit consent, and apply its own rate limiting.

## Install

```bash
npm install @veygrit/address-adapter-sg
```

## Use

```js
import { createOneMapCandidates } from "@veygrit/address-adapter-sg";

const candidates = createOneMapCandidates(oneMapJson, {
  observedAt: new Date().toISOString(),
});

// The person must review every proposed field before saving.
console.log(candidates[0].manualReviewRequired); // true
```

## Guarantees and limits

Each result provides a source ID, source URL, observation time, advisory
confidence class, raw provider field evidence, and
`manualReviewRequired: true`.

This package never:

- calls OneMap or retains its token;
- concludes that an address exists, is deliverable, or belongs to someone;
- invents an apartment, floor, unit, or recipient; or
- transfers provider response records into the package.

## Data boundary

All fixtures are synthetic. No OneMap records, AFMT profiles, map datasets, or
personal addresses are bundled. Refer to [SOURCES.md](./SOURCES.md) before
connecting a live source.

## Development

```bash
npm test
```

## Licence

Apache-2.0. See [LICENSE](./LICENSE).
