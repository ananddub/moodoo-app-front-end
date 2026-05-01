# Admin Features — Backend Spec

Two new backend endpoints needed to complete the admin UI. Both are confirmed missing from the current OpenAPI docs (`backend_docs/openapi3.json`).

---

## 1. Broadcast Notification to Workspace

Admin can send a message to all members of their workspace directly from the Notifications page.

```
POST /api/v1/notifications/broadcast
Authorization: Bearer <token>   (must be admin — is_admin: true)
Content-Type: application/json
```

**Request body:**
```json
{
  "workspace_id": "uuid",
  "message": "Don't forget to log your mood today!"
}
```

**What it does:**
- Validates caller is `is_admin: true` — return `403` otherwise
- Creates one `info`-type notification record for every accepted member of the workspace (excluding the admin themselves)
- Title: something like `"Message from your admin"` or configurable — your call
- `is_read: false` on all created records
- Returns count of members notified

**Response `data`:**
```json
{ "sent_count": 12 }
```

**Errors:**
| HTTP | Condition |
|---|---|
| `400` | `message` is missing or empty |
| `403` | Caller is not admin |
| `404` | `workspace_id` not found or caller is not a member |

---

## 2. Update Workspace

Admin can edit the workspace name from their profile page. Currently there is no `PATCH /workspaces/:id` route.

```
PATCH /api/v1/workspaces/:id
Authorization: Bearer <token>   (must be admin of that workspace)
Content-Type: application/json
```

**Request body:**
```json
{
  "name": "Idealoft Studio"
}
```

All fields optional — only send what changed.

**Response `data`** — updated `WorkspaceResponse` (same shape as `GET /workspaces/:id`):
```json
{
  "id": "uuid",
  "name": "Idealoft Studio",
  "slug": "idealoft-studio",
  "description": "...",
  "is_active": true,
  "role": "admin",
  "stats": { ... },
  "created_at": "...",
  "updated_at": "..."
}
```

**Errors:**
| HTTP | Condition |
|---|---|
| `400` | `name` empty or too short (< 3 chars) |
| `403` | Caller is not admin of this workspace |
| `404` | Workspace not found |

---

## Notes

- The "Number of Employees" dropdown in the admin profile UI (`1-10`, `10-50`, `50-100`, etc.) is currently local state only. If you want to persist it, we can add a `size_range` field to the workspace update request — let us know and we'll add it to the frontend too.
- Once these two endpoints are live, we'll wire up the Save button on the admin profile and the Send Notification button on the notifications page.
