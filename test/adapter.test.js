import assert from "node:assert/strict";
import test from "node:test";

import {
  ONEMAP_SEARCH_API_URL,
  buildOneMapSearchRequest,
  createOneMapCandidates,
} from "../src/index.js";

test("describes a caller-authenticated and redacted search request", () => {
  const request = buildOneMapSearchRequest({ query: "Example Road" });

  assert.equal(request.endpoint, ONEMAP_SEARCH_API_URL);
  assert.equal(request.requiredSecret, "caller-managed bearer token");
  assert.equal(request.query.searchVal, "Example Road");
  assert.deepEqual(request.privacy.doNotSend, [
    "recipientName",
    "phone",
    "email",
    "unitUnlessRequired",
  ]);
});

test("maps a synthetic OneMap result without turning it into verification", () => {
  const candidates = createOneMapCandidates(
    {
      results: [
        {
          ADDRESS: "1 EXAMPLE ROAD SINGAPORE 000001",
          BLK_NO: "1",
          ROAD_NAME: "EXAMPLE ROAD",
          BUILDING: "NIL",
          POSTAL: "000001",
          PLANNING: "EXAMPLE AREA",
        },
      ],
    },
    { observedAt: "2026-08-05T00:00:00.000Z" },
  );

  assert.equal(candidates.length, 1);
  assert.equal(candidates[0].countryCode, "SG");
  assert.equal(candidates[0].status, "candidate");
  assert.equal(candidates[0].manualReviewRequired, true);
  assert.equal(candidates[0].fields.postalCode.value, "000001");
  assert.equal(candidates[0].fields.buildingName, undefined);
});

test("does not create a candidate when no results are supplied", () => {
  assert.deepEqual(createOneMapCandidates({ results: [] }, { observedAt: "2026-08-05T00:00:00.000Z" }), []);
});
