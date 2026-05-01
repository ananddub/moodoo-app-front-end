# Plan Metadata — Frontend Spec

The pricing page renders plan descriptions and feature lists. Today these are hardcoded on the frontend in a `PLAN_META` map keyed by plan name. We'd like the backend to own this content so the marketing team can edit copy without a frontend deploy.

---

## What we need

Extend the existing `PlanResponse` shape to include description and feature list:

### `GET /api/v1/plans` — extended response

```json
{
  "successfully": true,
  "data": [
    {
      "id": 1,
      "name": "Standard",
      "amount_paise": 0,
      "billing_cycle": "monthly",
      "currency": "INR",
      "is_active": true,
      "description": "Perfect for small teams starting their mood journey.",
      "features": [
        "Unlimited personal check-ins",
        "Basic team insights",
        "7-day history"
      ],
      "is_popular": false,
      "price_subtitle": null,
      "created_at": "..."
    }
  ]
}
```

New fields (all optional from a backend perspective — frontend treats `null/empty` as "no marketing copy"):

| Field | Type | Notes |
|-------|------|-------|
| `description` | `string` | Short tagline shown under the plan name |
| `features` | `string[]` | Bullet list of features. Each ≤ 80 chars |
| `is_popular` | `boolean` | If true, the card is highlighted on the pricing page |
| `price_subtitle` | `string \| null` | Small text under price (e.g. `/user /month`) |

---

## TypeScript change

```typescript
export interface PlanResponse {
  // existing
  id?: number;
  name?: string;
  amount_paise?: number;
  billing_cycle?: string;
  currency?: string;
  is_active?: boolean;
  created_at?: string;
  // new
  description?: string;
  features?: string[];
  is_popular?: boolean;
  price_subtitle?: string;
}
```

---

## Migration

A simple addition to the `plans` table:

```sql
ALTER TABLE plans
  ADD COLUMN description TEXT,
  ADD COLUMN features JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN is_popular BOOLEAN DEFAULT FALSE,
  ADD COLUMN price_subtitle VARCHAR(40);
```

Seed the existing plans (Standard, Pro, Enterprise) with the current copy from frontend `PLAN_META` so we don't lose anything when we cut over.

---

## Frontend behaviour after this lands

The `PLAN_META` map will be deleted and pricing cards will read everything (`description`, `features`, `is_popular`, `price_subtitle`) directly from the `PlanResponse`. Editing pricing copy becomes a single-row DB update — no deploy needed.

---

## Priority

Low. The hardcoded map works today; this is just to remove the frontend coupling and let non-engineers manage marketing copy.
