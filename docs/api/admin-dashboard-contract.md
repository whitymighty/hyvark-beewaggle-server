# Admin Dashboard API Contract

This document describes the backend API surface expected by a future Beewaggle admin dashboard.

The admin dashboard is separate from this backend repository. It should consume backend APIs for management, support, operations, and internal visibility.

All endpoints are prefixed with:

```txt
/v1
```

## Scope

The admin dashboard is for Beewaggle operators and internal support, not normal merchant-facing plugin/app UX.

Primary use cases:

- View tenants
- Inspect connected WooCommerce/Shopify sources
- View subscription and license status
- Inspect entitlements and usage
- Review rules and templates
- Diagnose event ingestion
- Diagnose delivery failures
- View channel connections
- Review audit logs
- Handle deletion requests

## Authentication

Admin endpoints are protected by a simple static bearer token for now.

Set the backend environment variable:

```txt
ADMIN_API_TOKEN=long-random-admin-token
```

Pass the token on every `/v1/admin/*` request:

```txt
Authorization: Bearer <ADMIN_API_TOKEN>
```

Future versions should replace this with:

- authenticated admin user
- role/permission checks
- sessions/JWT
- audit logging for sensitive actions

Suggested roles:

```txt
admin
support
billing
readonly
```

## Dashboard Summary

Implemented.

```txt
GET /v1/admin/summary
```

Expected response:

```json
{
  "tenants": {
    "total": 120,
    "active": 98,
    "deletionRequested": 2
  },
  "sources": {
    "woocommerce": 80,
    "shopify": 40,
    "active": 110,
    "disconnected": 10
  },
  "deliveries": {
    "today": 12400,
    "failedToday": 120
  },
  "subscriptions": {
    "active": 70,
    "trialing": 20,
    "pastDue": 4,
    "cancelled": 12
  }
}
```

## Tenants

### List Tenants

```txt
GET /v1/admin/tenants
```

Query params:

```txt
search
deletionStatus=active|deletion_requested
limit
offset
```

Expected response:

```json
{
  "items": [
    {
      "id": "...",
      "name": "Example Store",
      "primaryEmail": "merchant@example.com",
      "createdAt": "2026-05-12T10:00:00.000Z",
      "deletionRequestedAt": null,
      "scheduledDeletionAt": null,
      "subscription": {
        "status": "active",
        "planKey": "woo_pro"
      },
      "sources": {
        "count": 1,
        "providers": ["woocommerce"]
      }
    }
  ],
  "nextCursor": null
}
```

### Get Tenant

```txt
GET /v1/admin/tenants/:tenantId
```

### Tenant Relation Endpoints

Implemented tenant-scoped relation endpoints:

```txt
GET /v1/admin/tenants/:tenantId/subscription
GET /v1/admin/tenants/:tenantId/sources
GET /v1/admin/tenants/:tenantId/licenses
GET /v1/admin/tenants/:tenantId/entitlements
GET /v1/admin/tenants/:tenantId/rules
GET /v1/admin/tenants/:tenantId/templates
GET /v1/admin/tenants/:tenantId/channel-connections
GET /v1/admin/tenants/:tenantId/contacts
GET /v1/admin/tenants/:tenantId/device-tokens
GET /v1/admin/tenants/:tenantId/events
GET /v1/admin/tenants/:tenantId/deliveries
GET /v1/admin/tenants/:tenantId/usage
GET /v1/admin/tenants/:tenantId/audit-logs
GET /v1/admin/tenants/:tenantId/billing-events
```

Supported query params where relevant:

```txt
sourceId
limit
```

Expected response:

```json
{
  "id": "...",
  "name": "Example Store",
  "primaryEmail": "merchant@example.com",
  "metadata": {},
  "createdAt": "...",
  "updatedAt": "...",
  "deletionRequestedAt": null,
  "scheduledDeletionAt": null
}
```

### Request Tenant Deletion

Deletion uses a 30-day grace period.

```txt
POST /v1/admin/tenants/:tenantId/deletion-request
```

Body:

```json
{
  "reason": "merchant_request"
}
```

Expected behavior:

- Set `deletionRequestedAt`
- Set `scheduledDeletionAt` to 30 days later
- Disable or restrict new delivery activity
- Write audit log

### Cancel Tenant Deletion

```txt
POST /v1/admin/tenants/:tenantId/deletion-cancel
```

Expected behavior:

- Clear deletion request fields
- Restore tenant if still within grace period
- Write audit log

## Sources

### List Tenant Sources

```txt
GET /v1/admin/tenants/:tenantId/sources
```

Expected response:

```json
[
  {
    "id": "...",
    "type": "commerce",
    "provider": "woocommerce",
    "name": "Main Store",
    "externalRef": "https://store.example.com",
    "domain": "store.example.com",
    "status": "active",
    "defaultCurrency": "QAR",
    "timezone": "Asia/Qatar",
    "locale": "en",
    "capabilities": {},
    "lastSeenAt": "...",
    "createdAt": "..."
  }
]
```

### Get Source

```txt
GET /v1/admin/sources/:sourceId
```

Expected response includes:

- source metadata
- tenant summary
- latest events
- latest delivery failures
- channel connection status
- source token count, without raw tokens

### List Sources

```txt
GET /v1/admin/sources
```

Query params:

```txt
tenantId
provider
status
```

### Source Relation Endpoints

Implemented source-scoped relation endpoints:

```txt
GET /v1/admin/sources/:sourceId/rules
GET /v1/admin/sources/:sourceId/templates
GET /v1/admin/sources/:sourceId/channel-connections
GET /v1/admin/sources/:sourceId/contacts
GET /v1/admin/sources/:sourceId/device-tokens
GET /v1/admin/sources/:sourceId/events
GET /v1/admin/sources/:sourceId/deliveries
```

Supported query params where relevant:

```txt
limit
```

### Disconnect Source

```txt
POST /v1/admin/sources/:sourceId/disconnect
```

Expected behavior:

- Mark source as disconnected
- Disable source tokens
- Stop new ingestion
- Write audit log

## Subscriptions

### Get Tenant Subscription Status

Admin can reuse the public status model with more detail.

```txt
GET /v1/admin/tenants/:tenantId/subscription
```

Expected response:

```json
{
  "subscription": {
    "id": "...",
    "status": "active",
    "billingProvider": "manual",
    "externalCustomerId": null,
    "externalSubscriptionId": null,
    "currentPeriodStart": null,
    "currentPeriodEnd": null,
    "trialEndsAt": null,
    "cancelledAt": null
  },
  "plan": {
    "id": "...",
    "key": "woo_pro",
    "name": "WooCommerce Pro"
  },
  "features": {},
  "limits": {},
  "overrides": {},
  "usage": {}
}
```

### Manually Assign Plan

Useful before payment provider integration is finalized.

```txt
POST /v1/admin/subscriptions/manual
```

Body:

```json
{
  "tenantId": "...",
  "planKey": "pro",
  "status": "manual_grant",
  "expiresAt": "2026-12-31T23:59:59.000Z"
}
```

Expected behavior:

- Create or update subscription
- Set billing provider to `manual`
- Store `expiresAt` as `currentPeriodEnd`
- If `expiresAt` is omitted or `null`, the manual grant does not expire automatically
- Expired manual grants should no longer return plan features in entitlement status
- Update entitlements
- Write audit log

### Cancel Manual Grant

```txt
POST /v1/admin/tenants/:tenantId/subscription/manual/cancel
```

## Plans

Allowed `billingInterval` values:

```txt
month
quarter
half_year
year
```

Use `null` for free/non-recurring plans.

## Features

Features are the checklist used when creating or editing plans. A plan unlocks
only the features selected on it. Anything not selected is unavailable.

```txt
GET    /v1/admin/features
POST   /v1/admin/features
GET    /v1/admin/features/:featureId
PATCH  /v1/admin/features/:featureId
DELETE /v1/admin/features/:featureId
```

Create/update body:

```json
{
  "key": "manual_push",
  "name": "Manual Push Notifications",
  "category": "notifications",
  "description": null,
  "active": true,
  "metadata": {}
}
```

### List Plans

```txt
GET /v1/admin/plans
```

Expected response:

```json
[
  {
    "id": "...",
    "key": "pro",
    "name": "Pro",
    "selectedFeatures": [
      {
        "id": "...",
        "key": "manual_push",
        "name": "Manual Push Notifications",
        "category": "notifications",
        "active": true
      }
    ],
    "limits": {},
    "billingInterval": "month",
    "visible": true
  }
]
```

### Update Plan

```txt
PATCH /v1/admin/plans/:planId
```

Body:

```json
{
  "name": "Pro",
  "featureKeys": [
    "manual_push",
    "email_notifications",
    "webhook_notifications"
  ],
  "limits": {
    "monthly_deliveries": null,
    "active_rules": null,
    "sources": 1
  },
  "visible": true
}
```

Plan changes affect future entitlement resolution.

## Licenses

### List Tenant Licenses

```txt
GET /v1/admin/licenses?tenantId=...
```

Expected response:

```json
[
  {
    "id": "...",
    "status": "active",
    "activationLimit": 1,
    "activationCount": 1,
    "expiresAt": null,
    "revokedAt": null,
    "activations": [
      {
        "id": "...",
        "siteUrl": "https://store.example.com",
        "sourceId": "...",
        "activatedAt": "...",
        "lastSeenAt": "..."
      }
    ]
  }
]
```

### Issue License

```txt
POST /v1/admin/tenants/:tenantId/licenses
```

Body:

```json
{
  "subscriptionId": "...",
  "activationLimit": 1,
  "expiresAt": null
}
```

Response should include the raw license key once.

### Revoke License

```txt
POST /v1/admin/licenses/:licenseId/revoke
```

## Entitlements

### Set Entitlement Override

```txt
PUT /v1/admin/entitlements/:key?tenantId=...
```

Body:

```json
{
  "value": true,
  "expiresAt": null,
  "reason": "temporary_support_override"
}
```

Examples:

```txt
feature.manual_push
limit.monthly_deliveries
limit.active_rules
```

### Remove Entitlement Override

```txt
DELETE /v1/admin/entitlements/:key?tenantId=...
```

## Rules

### List Tenant Rules

```txt
GET /v1/admin/rules?tenantId=...
```

Query params:

```txt
sourceId
status
eventType
```

### Disable Rule

```txt
POST /v1/admin/rules/:ruleId/disable
```

Used when a rule is causing problems.

Expected behavior:

- Set status to `disabled`
- Write audit log

## Templates

### List Tenant Templates

```txt
GET /v1/admin/templates?tenantId=...
```

Query params:

```txt
channelType
purpose
active
```

### Get Template

```txt
GET /v1/admin/templates/:templateId
```

Admin should be able to inspect template content for support/debugging.

## Events

### List Events

```txt
GET /v1/admin/events?tenantId=...
```

Query params:

```txt
sourceId
eventType
from
to
limit
cursor
```

Expected response:

```json
{
  "items": [
    {
      "id": "...",
      "sourceId": "...",
      "eventType": "commerce.shipment.tracking_added",
      "purpose": "transactional",
      "idempotencyKey": "...",
      "occurredAt": "...",
      "receivedAt": "...",
      "subjectType": "order",
      "subjectExternalId": "10045"
    }
  ],
  "nextCursor": null
}
```

### Get Event

```txt
GET /v1/admin/events/:eventId
```

Expected response includes:

- normalized event metadata
- minimal payload
- eligibility snapshot
- deliveries created from this event

Raw commerce payloads should not be available because Beewaggle should not store them by default.

## Deliveries

### List Deliveries

```txt
GET /v1/admin/deliveries?tenantId=...
```

Query params:

```txt
sourceId
channelType
status
eventType
from
to
limit
cursor
```

Expected response:

```json
{
  "items": [
    {
      "id": "...",
      "sourceId": "...",
      "eventId": "...",
      "ruleId": "...",
      "channelType": "email",
      "purpose": "transactional",
      "status": "failed",
      "scheduledAt": "...",
      "sentAt": null,
      "failedAt": "..."
    }
  ],
  "nextCursor": null
}
```

### Get Delivery

```txt
GET /v1/admin/deliveries/:deliveryId
```

Expected response includes:

- delivery record
- rendered content summary
- recipient summary
- attempts
- related event
- related rule
- related channel connection

### Retry Delivery

```txt
POST /v1/admin/deliveries/:deliveryId/retry
```

Expected behavior:

- Only retry failed/expired deliveries where safe.
- Create a new delivery attempt.
- Queue the appropriate channel worker.
- Write audit log.

## Channel Connections

### List Tenant Channel Connections

```txt
GET /v1/admin/channel-connections?tenantId=...
```

Expected response:

```json
[
  {
    "id": "...",
    "sourceId": "...",
    "type": "firebase_push",
    "provider": "firebase_fcm",
    "name": "Main Mobile App",
    "enabled": true,
    "hasCredentials": true,
    "settings": {},
    "lastVerifiedAt": null,
    "createdAt": "..."
  }
]
```

Encrypted credentials should never be returned.

### Disable Channel Connection

```txt
POST /v1/admin/channel-connections/:connectionId/disable
```

## Device Tokens

### List Contact Device Tokens

```txt
GET /v1/admin/tenants/:tenantId/device-tokens
```

Query params:

```txt
sourceId
externalContactId
enabled
platform
```

Expected response should not include raw tokens.

```json
[
  {
    "id": "...",
    "sourceId": "...",
    "externalContactId": "customer_123",
    "provider": "firebase_fcm",
    "platform": "ios",
    "appIdentifier": "com.example.store",
    "enabled": true,
    "lastSeenAt": "...",
    "revokedAt": null
  }
]
```

### Revoke Device Token

```txt
POST /v1/admin/device-tokens/:tokenId/revoke
```

## Usage And Analytics

### Current Usage

```txt
GET /v1/admin/tenants/:tenantId/usage
```

Expected response:

```json
{
  "periodStart": "2026-05-01T00:00:00.000Z",
  "periodEnd": "2026-06-01T00:00:00.000Z",
  "usage": {
    "monthly_deliveries": "12400"
  },
  "limits": {
    "monthly_deliveries": null
  }
}
```

### Delivery Metrics

Implemented.

```txt
GET /v1/admin/analytics/deliveries?tenantId=...
```

Query params:

```txt
from
to
bucket
channelType
sourceId
```

Expected response:

```json
{
  "series": [
    {
      "bucketStart": "2026-05-12T00:00:00.000Z",
      "sent": 1200,
      "failed": 18
    }
  ]
}
```

## Audit Logs

### List Audit Logs

```txt
GET /v1/admin/tenants/:tenantId/audit-logs
```

Query params:

```txt
action
actorType
entityType
from
to
limit
cursor
```

Expected response:

```json
{
  "items": [
    {
      "id": "...",
      "action": "rule.disabled",
      "actorType": "admin",
      "actorId": "...",
      "entityType": "rule",
      "entityId": "...",
      "metadata": {},
      "createdAt": "..."
    }
  ],
  "nextCursor": null
}
```

## Billing Events

Payment provider integration is deferred for now.

Admin dashboard should eventually expose billing events for debugging:

```txt
GET /v1/admin/tenants/:tenantId/billing-events
```

For now, subscription state may be managed manually.

## Safety Rules

Admin APIs must follow these rules:

- Do not return raw source tokens.
- Do not return raw license keys after issue time.
- Do not return encrypted credentials.
- Do not store or return raw Firebase device tokens.
- Do not expose full commerce payloads.
- Write audit logs for sensitive actions.
- Enforce admin role permissions.
- Keep tenant isolation explicit.

## Implementation Priority

Suggested order:

1. Admin auth placeholder/guard.
2. Tenant list/detail.
3. Source list/detail.
4. Subscription status/manual grant.
5. Delivery/event inspection.
6. Rule/template inspection.
7. Channel connection inspection.
8. Audit logs.
9. Deletion request/cancel.
10. Retry delivery.

## Implemented Admin Endpoint Index

All routes below require:

```txt
Authorization: Bearer <ADMIN_API_TOKEN>
```

Tenants:

```txt
POST  /v1/admin/tenants
GET   /v1/admin/tenants
GET   /v1/admin/tenants/:id
PATCH /v1/admin/tenants/:id
POST  /v1/admin/tenants/:id/deletion-request
POST  /v1/admin/tenants/:id/deletion-cancel
```

Tenant relations:

```txt
GET /v1/admin/tenants/:id/subscription
GET /v1/admin/tenants/:id/sources
GET /v1/admin/tenants/:id/licenses
GET /v1/admin/tenants/:id/entitlements
GET /v1/admin/tenants/:id/rules
GET /v1/admin/tenants/:id/templates
GET /v1/admin/tenants/:id/channel-connections
GET /v1/admin/tenants/:id/contacts
GET /v1/admin/tenants/:id/device-tokens
GET /v1/admin/tenants/:id/events
GET /v1/admin/tenants/:id/deliveries
GET /v1/admin/tenants/:id/usage
GET /v1/admin/tenants/:id/audit-logs
GET /v1/admin/tenants/:id/billing-events
```

Sources:

```txt
POST  /v1/admin/sources
GET   /v1/admin/sources
GET   /v1/admin/sources/:id
PATCH /v1/admin/sources/:id
POST  /v1/admin/sources/:id/disconnect
POST  /v1/admin/sources/:id/tokens/rotate
```

Source relations:

```txt
GET /v1/admin/sources/:id/rules
GET /v1/admin/sources/:id/templates
GET /v1/admin/sources/:id/channel-connections
GET /v1/admin/sources/:id/contacts
GET /v1/admin/sources/:id/device-tokens
GET /v1/admin/sources/:id/events
GET /v1/admin/sources/:id/deliveries
```

Rules, templates, and channels:

```txt
POST   /v1/admin/rules
GET    /v1/admin/rules
GET    /v1/admin/rules/:id
PATCH  /v1/admin/rules/:id
POST   /v1/admin/rules/:id/enable
POST   /v1/admin/rules/:id/disable
DELETE /v1/admin/rules/:id

POST   /v1/admin/templates
GET    /v1/admin/templates
GET    /v1/admin/templates/:id
PATCH  /v1/admin/templates/:id
DELETE /v1/admin/templates/:id

POST   /v1/admin/channel-connections
GET    /v1/admin/channel-connections
GET    /v1/admin/channel-connections/:id
PATCH  /v1/admin/channel-connections/:id
POST   /v1/admin/channel-connections/:id/enable
POST   /v1/admin/channel-connections/:id/disable
DELETE /v1/admin/channel-connections/:id
```

Contacts and device tokens:

```txt
POST   /v1/admin/contacts
GET    /v1/admin/contacts
GET    /v1/admin/contacts/:id
PATCH  /v1/admin/contacts/:id
DELETE /v1/admin/contacts/:id

GET    /v1/admin/device-tokens
GET    /v1/admin/device-tokens/:id
POST   /v1/admin/device-tokens/:id/revoke
DELETE /v1/admin/device-tokens/:id
```

Events and deliveries:

```txt
GET  /v1/admin/events
GET  /v1/admin/events/:id

GET  /v1/admin/deliveries
GET  /v1/admin/deliveries/:id
POST /v1/admin/deliveries/:id/retry
POST /v1/admin/deliveries/:id/cancel
```

Plans, subscriptions, licenses, and entitlements:

```txt
POST  /v1/admin/plans
GET   /v1/admin/plans
GET   /v1/admin/plans/:id
PATCH /v1/admin/plans/:id
DELETE /v1/admin/plans/:id

GET   /v1/admin/subscriptions
GET   /v1/admin/subscriptions/:id
PATCH /v1/admin/subscriptions/:id
POST  /v1/admin/subscriptions/manual
POST  /v1/admin/tenants/:tenantId/subscription/manual/cancel

POST /v1/admin/licenses
POST /v1/admin/licenses/activate
GET  /v1/admin/licenses
POST /v1/admin/licenses/:id/revoke

GET    /v1/admin/entitlements/status
GET    /v1/admin/entitlements
PUT    /v1/admin/entitlements/:key
DELETE /v1/admin/entitlements/:key
```

Summary and analytics:

```txt
GET /v1/admin/summary
GET /v1/admin/analytics/deliveries
```
