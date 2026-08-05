export const COUNTRY_CODE = "SG";
export const ONEMAP_SEARCH_API_URL = "https://www.onemap.gov.sg/api/common/elastic/search";

const SOURCE = Object.freeze({
  id: "singapore-onemap-search-api",
  url: ONEMAP_SEARCH_API_URL,
  kind: "official-map-address-search-api",
});

function cleanText(value) {
  const text = String(value ?? "").trim();
  return text && text.toUpperCase() !== "NIL" ? text : null;
}

function providerField(value, providerKey) {
  const cleanValue = cleanText(value);
  return cleanValue
    ? {
        value: cleanValue,
        evidence: { providerKey, source: SOURCE.id },
        confidence: "provider-reported",
        manualReviewRequired: true,
      }
    : null;
}

function compactFields(fields) {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== null),
  );
}

/**
 * Describes an opt-in request. The caller owns authentication and must not send
 * recipient data, phone numbers, e-mail addresses, or unneeded unit details.
 */
export function buildOneMapSearchRequest({ query, page = 1 } = {}) {
  const normalizedQuery = cleanText(query);
  if (!normalizedQuery) throw new TypeError("query is required");
  if (!Number.isInteger(page) || page < 1) throw new RangeError("page must be a positive integer");

  return Object.freeze({
    endpoint: ONEMAP_SEARCH_API_URL,
    method: "GET",
    requiredSecret: "caller-managed bearer token",
    query: Object.freeze({
      searchVal: normalizedQuery,
      returnGeom: "N",
      getAddrDetails: "Y",
      pageNum: String(page),
    }),
    privacy: Object.freeze({
      sendOnlyAfterConsent: true,
      doNotSend: ["recipientName", "phone", "email", "unitUnlessRequired"],
    }),
  });
}

export function candidateFromOneMapRecord(record, { observedAt } = {}) {
  if (!record || typeof record !== "object") throw new TypeError("record must be an object");
  const observed = cleanText(observedAt);
  if (!observed) throw new TypeError("observedAt is required");

  const fields = compactFields({
    postalCode: providerField(record.POSTAL, "POSTAL"),
    address: providerField(record.ADDRESS, "ADDRESS"),
    blockNumber: providerField(record.BLK_NO, "BLK_NO"),
    roadName: providerField(record.ROAD_NAME, "ROAD_NAME"),
    buildingName: providerField(record.BUILDING, "BUILDING"),
    planningArea: providerField(record.PLANNING, "PLANNING"),
  });

  if (!fields.address && !fields.roadName) {
    throw new TypeError("record must contain an address or road name candidate");
  }

  return Object.freeze({
    countryCode: COUNTRY_CODE,
    status: "candidate",
    source: Object.freeze({ ...SOURCE, observedAt: observed }),
    fields: Object.freeze(fields),
    confidence: "provider-reported",
    manualReviewRequired: true,
    limitations: Object.freeze([
      "A search result is not proof of address existence, delivery, recipient, or legal service.",
      "Coordinates are deliberately excluded from this address-form adapter.",
      "A caller must validate source terms, consent, rate limits, and freshness before use.",
    ]),
  });
}

export function createOneMapCandidates(payload, options) {
  const records = payload?.results;
  if (!Array.isArray(records)) return [];
  return records.map((record) => candidateFromOneMapRecord(record, options));
}
