# BeeWaggle System Logic

This document captures the current agreed system logic for BeeWaggle: what the
backend owns, what the plugin/app owns, what data lives where, and how the main
notification flows work.

It is the fastest document to read when returning to the project after time
away.

## 1. Final Direction

BeeWaggle is the backend automation engine behind platform-specific products.

The first products are:

- WooCommerce plugin
- Shopify app

The backend should not be marketed as the first customer-facing product. Most
merchants should experience BeeWaggle through the WooCommerce plugin or Shopify
app.

The first commercial focus is e-commerce. Custom platforms and non-commerce
systems come later.

## 2. Architecture

BeeWaggle starts as a modular monolith.

Stack:

- NestJS
- PostgreSQL
- Redis
- BullMQ
- Single backend deployment

The project should not start as microservices. Heavy parts may be extracted only
if load later proves that extraction is needed.

Core modules:

```txt
auth
tenants
subscriptions
entitlements
sources
events
rules
templates
channels
deliveries
contacts
integrations
analytics
billing
audit
admin
```

## 3. Product Boundary

This repository is backend-only.

Separate projects own:

- WooCommerce plugin
- Shopify app
- Admin dashboard frontend
- Landing page
- Documentation website
- Future SDKs
- Future marketplace apps

The backend provides APIs and contracts for those projects.

## 4. Platform Responsibility

The backend should be platform-agnostic after data reaches it.

WooCommerce and Shopify details belong in their own integration projects.

The plugin/app is responsible for:

- Understanding platform hooks and APIs
- Mapping platform events into BeeWaggle normalized events
- Reading consent from the platform/plugin ecosystem
- Reading marketplace plugin data
- Storing platform-local data that should not live in BeeWaggle
- Providing the merchant-facing UI

The backend is responsible for:

- Tenant/source identity
- Source token validation
- Plans, features, entitlements, and subscriptions
- Rules
- Templates
- Normalized event ingestion
- Delivery creation
- Firebase push sending
- Webhook sending
- Email task creation
- Analytics basics
- Audit records
- Deletion lifecycle

## 5. Data Ownership

Commerce data stays in the commerce platform.

For WooCommerce:

- Orders live in WordPress/WooCommerce.
- Customers live in WordPress/WooCommerce.
- Consent lives in WordPress/plugin data.
- Marketplace-specific data lives in the relevant WordPress marketplace plugin.
- Device tokens live in WordPress/plugin tables.

For Shopify:

- Orders live in Shopify.
- Customers live in Shopify.
- Consent lives in Shopify/app-managed state.
- Device tokens live in the app-side storage chosen for that integration.

BeeWaggle should not mirror full commerce databases.

BeeWaggle may store:

- Tenant records
- Source records
- Source token hashes
- Subscription/license state
- Feature selections and entitlement overrides
- Rules
- Templates
- Channel connections and encrypted provider credentials
- Minimal normalized event snapshots
- Delivery records
- Delivery attempts
- Usage counters
- Analytics aggregates
- Audit logs

BeeWaggle should not store:

- Full order history
- Full customer profiles
- Full product catalogs
- Payment card data
- Full addresses unless explicitly needed for a notification
- Firebase device tokens
- Platform-specific plugin internals

## 6. Source Model

A source is a connected platform that emits normalized events.

Phase 1 source providers:

```txt
woocommerce
shopify
```

Source type:

```txt
commerce
```

The source stores platform traceability, but backend automation should operate
on normalized event concepts instead of branching deeply on WooCommerce vs
Shopify.

The plugin/app stores:

- `tenantId`
- `sourceId`
- `sourceToken`

The backend stores only the source token hash.

## 7. Authentication Model

Admin dashboard endpoints use the admin token.

Source-facing plugin/app endpoints use a source token:

```txt
Authorization: Bearer <sourceToken>
```

or:

```txt
X-Beewaggle-Source-Token: <sourceToken>
```

Raw source tokens are returned only when a source is created or rotated.

## 8. Normalized Events

The plugin/app sends normalized events to BeeWaggle.

BeeWaggle does not need to know which WordPress hook or Shopify webhook created
the event except as metadata.

Normalized event shape:

```json
{
  "schemaVersion": "2026-05-01",
  "idempotencyKey": "woocommerce:https://store.example.com:order:10045:confirmed",
  "eventType": "commerce.order.confirmed",
  "occurredAt": "2026-07-13T10:00:00.000Z",
  "subjectType": "order",
  "subjectExternalId": "10045",
  "recipient": {
    "externalId": "customer_123",
    "email": "buyer@example.com",
    "phone": "+974XXXXXXXX"
  },
  "eligibility": [
    {
      "channel": "email",
      "purpose": "transactional",
      "status": "allowed"
    },
    {
      "channel": "firebase_push",
      "purpose": "transactional",
      "status": "allowed"
    }
  ],
  "data": {
    "order": {
      "id": "10045",
      "number": "10045",
      "status": "processing",
      "total": "149.00",
      "currency": "QAR"
    }
  },
  "metadata": {
    "platform": "woocommerce",
    "hook": "woocommerce_order_status_processing"
  }
}
```

The plugin/app must send stable idempotency keys.

## 9. Consent And Eligibility

Consent is platform-local.

The plugin/app reads consent and sends the backend an eligibility array on each
event.

BeeWaggle uses eligibility to decide whether a rule action may create a
delivery.

Allowed eligibility values:

```txt
channel: email, firebase_push, webhook
purpose: transactional, marketing, operational
status: allowed, denied, unknown
```

This keeps privacy-sensitive consent logic close to the platform where it was
collected.

## 10. Rules

Rules live in BeeWaggle.

A rule says:

```txt
when eventType happens
if conditions match
create one or more delivery actions
optionally delay delivery
```

Rules are evaluated by the backend after an event is ingested.

The plugin/app may expose rule UI, but the backend remains the source of truth.

## 11. Templates

Templates live in BeeWaggle.

Templates are channel-specific:

```txt
email
firebase_push
webhook
```

Push templates store fields such as:

```json
{
  "title": "Order confirmed",
  "body": "Order {{ data.order.number }} is confirmed",
  "payload": {
    "orderId": "{{ data.order.id }}"
  }
}
```

Email templates store:

```txt
subject
htmlBody
textBody
```

BeeWaggle renders templates into delivery records using normalized event data.

## 12. Channel Connections

Channel connections live in BeeWaggle.

They define which providers can be used for a tenant/source.

Phase 1 channel types:

```txt
firebase_push
email
webhook
```

Firebase credentials live in BeeWaggle and are encrypted.

Email uses a backend-created task but is executed by the plugin/app using the
merchant's platform email setup.

Webhook credentials/settings live in BeeWaggle.

## 13. Firebase Push Flow

Final decision:

```txt
Firebase credentials live in BeeWaggle.
Firebase device tokens live in the plugin/app database.
BeeWaggle does not persist device tokens.
```

Flow:

```txt
1. Platform app or web app gets an FCM token.
2. WordPress plugin/app stores the token locally.
3. Plugin/app sends normalized event to BeeWaggle.
4. BeeWaggle evaluates rules.
5. BeeWaggle renders push template.
6. BeeWaggle creates a firebase_push delivery.
7. Plugin/app polls /v1/push-tasks.
8. Plugin/app resolves local tokens for the recipient.
9. Plugin/app submits tokens just-in-time to /v1/push-tasks/:deliveryId/send.
10. BeeWaggle sends through Firebase.
11. BeeWaggle stores delivery result counts, not tokens.
12. BeeWaggle returns invalid tokens.
13. Plugin/app deletes invalid tokens locally.
```

This is the privacy-aligned model.

The old backend token-registration model is deprecated. The server currently
rejects new `/v1/device-tokens` registration requests.

## 14. Email Flow

Final decision:

```txt
Templates live in BeeWaggle.
Rules live in BeeWaggle.
Email execution happens in plugin/app using merchant email setup.
```

Flow:

```txt
1. Plugin/app sends event.
2. BeeWaggle evaluates rules.
3. BeeWaggle renders email template.
4. BeeWaggle creates an email delivery task.
5. Plugin/app polls /v1/email-tasks.
6. Plugin/app sends email using WordPress/Shopify/merchant email setup.
7. Plugin/app reports sent/failed result.
8. BeeWaggle stores delivery status and attempt metadata.
```

The backend triggers and tracks the work. The plugin/app performs the actual
merchant email send.

## 15. Webhook Flow

Webhook delivery is backend-executed.

Flow:

```txt
1. Plugin/app sends event.
2. BeeWaggle evaluates rules.
3. BeeWaggle renders webhook payload.
4. BeeWaggle sends HTTP request to configured webhook URL.
5. BeeWaggle records delivery attempt and result.
```

## 16. SMS Direction

SMS is entering the backend as a provider-adapter channel. The first adapter is
Ooredoo REST.

BeeWaggle should expose one normalized SMS channel, not provider-specific public
paths.

Internal providers should be adapters:

```txt
ooredoo_rest
ooredoo_soap
twilio
vonage
sinch
infobip
bird
custom_http
```

The frontend/plugin chooses the provider in channel configuration. The backend
uses the matching adapter internally.

For Ooredoo specifically, the provided handoff recommends SOAP/XML for IP
whitelisting, but also exposes REST endpoints with Basic Auth. BeeWaggle is
starting with Ooredoo REST while keeping room for an Ooredoo SOAP adapter later.

Ooredoo credentials live in BeeWaggle channel connections. The plugin does not
talk to Ooredoo directly.

## 17. Subscription And Features

Plans are capability-based, not credit-based.

Seeded plans:

```txt
starter
pro
business
```

Features are first-class rows. Plans select features. A feature not selected on
the active plan is unavailable.

`limits` remains only for practical numeric boundaries, such as source count or
retention days.

Feature availability is exposed to plugins/apps through subscription status.

The plugin/app may hide UI for unavailable features, but backend enforcement is
authoritative.

## 18. Commercial Boundary

The commercial products are the WooCommerce plugin and Shopify app.

The backend supports:

- Plans
- Subscriptions
- Licenses
- Entitlements
- Manual grants
- Future billing provider webhooks

Payment provider integration was intentionally paused because Lemon Squeezy
paperwork was not ready.

The landing page is a separate project and may eventually sell the Pro plugin
through Lemon Squeezy or Paddle.

## 19. Admin Dashboard

The admin dashboard is a separate frontend project.

The backend provides admin endpoints for:

- Tenants
- Sources
- Plans
- Features
- Subscriptions
- Licenses
- Entitlements
- Rules
- Templates
- Channel connections
- Events
- Deliveries
- Analytics summaries
- Audit logs

Admin endpoints use the admin API token.

## 20. Current Implementation Reality

Implemented backend foundations include:

- Tenants
- Sources
- Source tokens
- Plans
- Features
- Subscriptions
- Licenses
- Entitlements
- Normalized events
- Rules
- Templates
- Channel connections
- Deliveries
- Email tasks
- Push tasks
- Firebase sending
- Webhooks
- Admin endpoint surfaces
- Basic analytics/audit/billing records

Important known gaps:

- One-call WooCommerce onboarding endpoint is not implemented yet.
- Public endpoint security still needs tightening before production.
- Feature enforcement exists for channels, but not every advanced feature yet.
- Billing provider integration is paused.
- Deletion worker still needs completion.
- Only the first SMS provider adapter, Ooredoo REST, has been started.
- Old `device_tokens` table/endpoints still exist for compatibility cleanup, but new token registration is rejected and push sending no longer uses backend-stored tokens.

## 21. Read This First Next Time

If you return to the project later, read these in order:

1. This document.
2. [WordPress Plugin API Contract](api/plugin-app-contract.md)
3. [Subscription Plans](subscription-plans.md)
4. [Technical Foundation](technical-foundation.md)
5. [Business Overview](business-overview.md)
