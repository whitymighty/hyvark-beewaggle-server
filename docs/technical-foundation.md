# Beewaggle Technical Foundation

## 1. Purpose

This document defines the technical foundation for the Beewaggle backend.

For the current end-to-end system ownership model, read
[BeeWaggle System Logic](system-logic.md) first. That document is the
authoritative summary of what the backend, plugin/app, dashboard, and future
clients each own.

This repository covers the backend only. Separate projects will cover the WooCommerce plugin, Shopify app, landing page, dashboards, docs, SDKs, and future marketplace apps.

The backend is the shared engine behind those products. It should remain mostly invisible to normal merchants while providing the APIs, automation, subscription state, delivery orchestration, and data model needed by the plugin/app projects.

## 2. Phase 1 Scope

Phase 1 focuses on e-commerce notification automation for:

- WooCommerce
- Shopify

Phase 1 notification channels:

- Firebase Cloud Messaging push notifications
- Email, triggered by backend and executed by plugin/app using merchant email setup
- Webhooks
- SMS through backend provider adapters, starting with Ooredoo REST

Deferred:

- WhatsApp
- Slack
- Teams
- Discord
- Custom platforms
- Non-e-commerce platforms
- Full mobile SDKs
- Full campaign engine
- Reviews/post-purchase flows
- Advanced returns/RMA workflows
- Full localization system
- Advanced branding system
- Test mode
- Source health dashboard

Some deferred areas may still influence the model lightly, but they should not drive Phase 1 implementation complexity.

## 3. Stack

The backend should start as a modular monolith.

Core stack:

- NestJS
- TypeScript
- PostgreSQL
- Redis
- BullMQ
- PM2
- Single deployment

The project should not start as microservices.

Initial deployment:

- One NestJS application
- PostgreSQL database
- Redis instance
- PM2 process management

The system starts tiny, predictable, and operationally simple. Operational simplicity matters more than theoretical scale at the beginning.

Possible later extractions:

- Heavy delivery workers
- Analytics processing
- Realtime features
- Campaign execution

Those should become separate services only if real load or operational pressure justifies it.

## 4. Repository Boundary

This repository is backend-only.

It should contain:

- API server
- Worker entrypoint if needed
- Backend modules
- Database schema/migrations
- Queue processors
- Provider adapters
- Internal documentation
- Backend tests

It should not contain:

- WooCommerce plugin implementation
- Shopify app implementation
- Landing page website
- Customer dashboard frontend
- Documentation site
- Mobile SDKs
- Public SDK packages, unless explicitly added later

Those projects consume this backend through stable APIs.

## 5. Application Shape

Recommended initial shape:

```txt
apps/api
├── auth
├── tenants
├── subscriptions
├── entitlements
├── sources
├── events
├── rules
├── templates
├── channels
├── deliveries
├── contacts
├── device-tokens
├── integrations
├── analytics
├── billing
└── audit
```

The monolith should be modular. Each module should own its internal logic and expose services to other modules through clear interfaces.

The backend may later have separate process entrypoints:

```txt
apps/api/src/main.ts
apps/api/src/worker.ts
```

Both can run from the same codebase and deployment:

```txt
pm2 start dist/main.js --name beewaggle-api
pm2 start dist/worker.js --name beewaggle-worker
```

This remains a monolith, not microservices.

## 6. Core Principle

Beewaggle backend should be platform-agnostic.

WooCommerce and Shopify are Phase 1 sources, but platform-specific extraction and quirks belong in the plugin/app projects.

The backend receives normalized data.

The client-facing integration projects handle:

- WooCommerce hooks
- WordPress plugin compatibility
- Shopify webhook details
- Shopify app installation details
- Consent extraction
- Platform-specific event mapping
- Platform-specific UI
- Email execution where applicable

The backend handles:

- Subscriptions
- Entitlements
- Source registration
- Normalized event ingestion
- Rules
- Templates
- Delivery orchestration
- Firebase push delivery
- Webhook delivery
- Email task triggering
- Usage tracking
- Analytics basics
- Data deletion lifecycle

## 7. Sources

In Phase 1, a source means a connected commerce system that emits normalized business events into Beewaggle.

Initial customer-facing sources:

- WooCommerce
- Shopify

The backend may store provider metadata for traceability, but business logic should operate on normalized source/event concepts rather than branching deeply on provider.

Example source fields:

```txt
id
tenant_id
type
provider
name
external_ref
status
metadata
created_at
updated_at
disconnected_at
```

Example source types:

```txt
commerce
```

Example providers:

```txt
woocommerce
shopify
```

Future providers can be added later without changing the core automation model.

## 8. Data Ownership

Commerce data should remain in the commerce platform.

For WooCommerce, the store data lives in WordPress/WooCommerce.

For Shopify, the store data lives in Shopify.

Beewaggle should not mirror commerce databases.

The backend should not store:

- Full order history
- Full customer profiles
- Full addresses
- Payment details
- Card data
- Full product catalogs
- Full cart contents unless explicitly needed for a notification
- Unnecessary platform metadata

The backend may store:

- Tenant/account records
- Source metadata
- Subscription and license state
- Rules
- Templates
- Channel configuration
- Minimal contact identifiers
- Minimal event snapshots needed for automation and delivery
- Delivery records
- Usage counters
- Analytics aggregates
- Audit logs

Data minimization is a technical and commercial principle.

## 9. Deletion Policy

Beewaggle should delete backend-held data upon request.

Deletion should not be immediate. It should enter a 30-day grace period before permanent deletion.

Recommended deletion lifecycle:

```txt
active -> deletion_requested -> scheduled_for_deletion -> deleted
```

During the grace period:

- Access may be disabled or restricted.
- New deliveries should stop unless explicitly restored.
- The tenant/source can potentially be restored.

After the grace period:

- Backend-held tenant/source data should be deleted or anonymized where legally and operationally appropriate.
- Billing records may need to be retained depending on provider/legal requirements.
- Audit logs may be retained in minimized form if required.

This does not imply deleting a copied commerce database, because Beewaggle should not have one.

## 10. Subscription Model

The backend should handle subscription management.

External payment platforms may process checkout, tax, invoices, and payment lifecycle events. Beewaggle backend stores the normalized subscription state and enforces access.

Likely payment providers:

- Lemon Squeezy
- Paddle
- Shopify Billing, later for Shopify plans
- Manual grants for internal/enterprise cases

Core concepts:

```txt
Tenant
Plan
Subscription
License
Entitlement
UsageMeter
BillingProviderAccount
BillingEvent
```

The subscription model should be tenant-centered.

```txt
Tenant -> Subscription -> Plan -> Entitlements -> Usage
```

External billing events map into internal subscription state.

Example subscription statuses:

```txt
trialing
active
past_due
cancelled
expired
paused
manual_grant
```

## 11. WooCommerce License Model

WooCommerce Pro will likely be sold through the landing page.

The backend should support license activation for the WooCommerce plugin.

Expected flow:

```txt
Merchant purchases WooCommerce Pro on landing page
Payment provider sends webhook to backend
Backend creates/updates subscription
Backend issues or associates license
Merchant activates license in WordPress plugin
Plugin connects source to tenant/license
Backend returns entitlements
```

License fields may include:

```txt
id
tenant_id
subscription_id
license_key_hash
status
activation_limit
activation_count
created_at
expires_at
revoked_at
```

License activation fields may include:

```txt
id
license_id
tenant_id
source_id
site_url
site_hash
activated_at
last_seen_at
deactivated_at
```

License keys should not be stored in plain text.

## 12. Shopify Subscription Model

Shopify may use Shopify-native billing later.

Shopify billing should still resolve into the same internal model:

```txt
Shopify billing status -> Subscription -> Plan -> Entitlements
```

The backend should avoid creating a separate access model for Shopify. Platform differences should be handled at billing provider integration boundaries.

## 13. Entitlements

Entitlements define what a tenant can use.

Examples:

```txt
feature.manual_push
feature.email_notifications
feature.webhook_notifications
feature.conditions
feature.advanced_workflows
limit.monthly_deliveries
limit.active_rules
limit.sources
limit.templates
limit.event_retention_days
limit.delivery_log_retention_days
```

The backend should enforce entitlements server-side.

Important enforcement points:

- Source connection
- License activation
- Rule creation
- Rule activation
- Template creation
- Channel configuration
- Delivery scheduling
- Monthly delivery volume
- Event retention
- Analytics retention

Plugins/apps may hide unavailable features, but backend enforcement is authoritative.

## 14. Plans

The current commercial plan model is capability-based, not usage-credit based.

Current seeded plan keys:

```txt
starter
pro
business
```

See [BeeWaggle Subscription Plans](subscription-plans.md) for the current plan definitions.

The backend should support plan definitions that include:

```txt
id
key
name
description
selected_features
limits
billing_interval
visibility
metadata
```

Features are stored as first-class rows and plans select them. Missing selected
features are treated as unavailable; there is no separate limits/capabilities
model.

Usage counters may exist for operational visibility and abuse prevention, but plan progression should be based on unlocked capabilities rather than notification credits, event quotas, or artificial usage caps.

## 15. Events

WooCommerce and Shopify integrations should send normalized events to the backend.

A normalized event should include:

```txt
event_id or idempotency_key
tenant/source identity
event_type
schema_version
occurred_at
received_at
recipient/contact snapshot
notification eligibility
event payload
metadata
```

Example event envelope:

```json
{
  "schemaVersion": "2026-05-01",
  "idempotencyKey": "source_123:commerce.order.shipped:order_987",
  "sourceId": "source_123",
  "eventType": "commerce.order.shipped",
  "occurredAt": "2026-05-12T10:00:00Z",
  "recipient": {
    "externalId": "customer_456",
    "email": "buyer@example.com"
  },
  "eligibility": [
    {
      "channel": "email",
      "purpose": "transactional",
      "status": "allowed"
    },
    {
      "channel": "push",
      "purpose": "transactional",
      "status": "allowed"
    }
  ],
  "data": {
    "order": {
      "id": "987",
      "number": "10045",
      "total": 89.5,
      "currency": "QAR",
      "trackingUrl": "https://example.com/track/987"
    }
  }
}
```

## 16. Initial Event Types

Phase 1 should focus on a compact commerce event set.

Core order events:

```txt
commerce.order.created
commerce.order.paid
commerce.order.payment_failed
commerce.order.cancelled
commerce.order.refunded
commerce.order.fulfilled
```

Shipping and fulfillment events:

```txt
commerce.shipment.created
commerce.shipment.label_created
commerce.shipment.tracking_added
commerce.shipment.in_transit
commerce.shipment.out_for_delivery
commerce.shipment.delivered
commerce.shipment.delayed
commerce.shipment.delivery_failed
commerce.shipment.pickup_ready
```

Customer and cart events:

```txt
commerce.customer.created
commerce.cart.abandoned
```

Inventory events:

```txt
commerce.product.low_stock
commerce.product.back_in_stock
```

Marketplace/vendor events can be supported when plugin/app integrations can emit them:

```txt
marketplace.vendor.application_created
marketplace.vendor.approved
marketplace.vendor.rejected
marketplace.vendor.order_created
marketplace.vendor.order_cancelled
marketplace.vendor.fulfillment_pending
marketplace.vendor.shipment_required
marketplace.vendor.shipment_late
marketplace.vendor.tracking_missing
marketplace.vendor.payout_ready
marketplace.vendor.payout_failed
marketplace.product.approved
marketplace.product.rejected
```

These names can be refined before implementation.

## 17. Idempotency

Duplicate protection is essential.

WooCommerce hooks and Shopify webhooks may retry or fire in ways that can produce duplicate events.

Every incoming event should include an idempotency key.

The backend should guarantee that the same idempotency key for the same source does not create duplicate deliveries.

Recommended uniqueness:

```txt
source_id + idempotency_key
```

If a duplicate event arrives:

- Return success if the original was accepted.
- Do not create duplicate deliveries.
- Optionally update last_seen/duplicate counters.

## 18. Purpose

Purpose describes why a notification is being sent.

Initial purposes:

```txt
transactional
marketing
operational
```

Examples:

Transactional:

```txt
commerce.order.created
commerce.order.paid
commerce.order.payment_failed
commerce.order.cancelled
commerce.order.refunded
commerce.shipment.tracking_added
commerce.shipment.delivered
```

Marketing:

```txt
commerce.cart.abandoned
commerce.product.back_in_stock
```

Operational:

```txt
commerce.product.low_stock
marketplace.vendor.fulfillment_pending
marketplace.vendor.shipment_late
```

The backend should maintain default purpose mappings for canonical events.

The plugin/app may provide purpose hints or overrides only where allowed.

## 19. Consent And Eligibility Boundary

Consent logic lives inside the plugin/app projects.

The backend should not inspect WordPress plugins, Shopify-specific fields, newsletter plugins, marketplace plugins, or consent plugin internals.

Plugin/app responsibilities:

- Extract consent or eligibility information
- Interpret platform-specific settings
- Understand installed marketplace/consent/newsletter plugins
- Decide whether a recipient is eligible for a purpose/channel
- Send normalized eligibility to backend

Backend responsibilities:

- Store the provided eligibility snapshot if needed
- Check eligibility before delivery
- Avoid sending when eligibility is denied
- Apply purpose/channel rules consistently

Example eligibility:

```json
[
  {
    "channel": "email",
    "purpose": "transactional",
    "status": "allowed"
  },
  {
    "channel": "push",
    "purpose": "marketing",
    "status": "denied"
  }
]
```

If eligibility is unknown, behavior should be conservative for marketing notifications.

## 20. Rules

A rule is a merchant-defined instruction that tells Beewaggle:

```txt
When this event happens,
if these conditions are true,
send this notification,
through this channel,
using this template,
at this time.
```

Rules are defined by merchants through the WooCommerce plugin or Shopify app UI.

The backend stores and evaluates rules.

Rule components:

```txt
trigger event
conditions
recipient
channel
template
purpose
timing/delay
enabled/disabled state
priority, optional
```

Example:

```txt
When: commerce.shipment.tracking_added
If: trackingUrl exists
Then: notify customer
Channel: email + push
Template: shipment_tracking_added
Timing: immediately
Purpose: transactional
```

Phase 1 rules should stay simple.

Supported initially:

- Event type trigger
- Basic field conditions
- Single action or simple multiple-channel action
- Immediate send
- Optional delay
- Enabled/disabled state

Deferred:

- Complex branching
- Visual journey builder
- Multi-step campaigns
- A/B testing
- Advanced segmentation
- AI optimization

## 21. Rule Conditions

Conditions should use normalized event data.

Possible operators:

```txt
equals
not_equals
exists
not_exists
greater_than
greater_than_or_equal
less_than
less_than_or_equal
contains
in
not_in
```

Example:

```json
{
  "field": "data.order.total",
  "operator": "greater_than_or_equal",
  "value": 100
}
```

Conditions should not require platform-specific field paths.

## 22. Presets

Presets are preconfigured rule templates shown in the plugin/app UI.

The backend should support creating normal rules from presets. Once created, they are rules like any other rule.

Core preset groups:

- Core Store
- Shipping & Fulfillment
- Customer Recovery
- Merchant Alerts
- Marketplace/Vendor
- Webhooks

Core store presets:

```txt
Order Confirmation
Payment Failed
Order Cancelled
Refund Issued
Customer Welcome
Low Stock Alert
High Value Order Alert
```

Shipping presets:

```txt
Order Fulfilled
Shipping Label Created
Shipment Created
Tracking Number Added
Order Shipped
Out For Delivery
Order Delivered
Shipment Delayed
Delivery Failed
Pickup Ready
```

Marketplace/vendor presets:

```txt
Vendor Application Received
Vendor Approved
Vendor Rejected
Vendor New Order
Vendor Order Cancelled
Vendor Fulfillment Reminder
Vendor Shipment Required
Vendor Late Shipment Alert
Vendor Tracking Missing
Vendor Low Stock
Vendor Payout Ready
Vendor Payout Failed
```

The plugin/app decides which presets to display based on platform capabilities.

## 23. Templates

Templates are centrally managed by Beewaggle backend.

Templates define notification content.

Examples:

Email:

```txt
subject
html_body
text_body
```

Push:

```txt
title
body
image_url
click_action
data payload
```

Webhook:

```txt
url
headers
body payload
```

Templates should support variables from normalized event data:

```txt
{{ data.order.number }}
{{ data.order.total }}
{{ data.order.currency }}
{{ data.order.trackingUrl }}
{{ recipient.email }}
```

Template rendering should happen centrally in the backend unless a channel requires plugin/app-side final rendering.

For email Phase 1:

- Backend owns and stores the template.
- Backend triggers the email task.
- Plugin/app executes the email using merchant email setup.
- The task may include rendered content or template data, depending on execution design.

Recommended approach:

- Backend renders the message content.
- Plugin/app receives a prepared email task.
- Plugin/app sends using merchant SMTP/provider.

This keeps template behavior consistent across WooCommerce and Shopify.

## 24. Channels

Phase 1 channels:

```txt
firebase_push
email
webhook
```

Channel responsibilities vary by channel.

Firebase push:

- Backend sends directly through FCM.
- Backend stores Firebase credentials.
- Plugin/app stores device tokens locally and submits them just-in-time for a push task.
- Backend records delivery attempts and token errors.

Email:

- Backend triggers email delivery.
- Backend uses centralized templates.
- Plugin/app executes the email using merchant SMTP/provider setup.
- Plugin/app reports result back to backend.

Webhook:

- Backend sends outbound webhook directly.
- Backend signs webhook requests.
- Backend handles retries and delivery logs.

## 25. Firebase FCM

Firebase Cloud Messaging is a first-class Phase 1 channel.

FCM is primarily a channel, not a business source.

Role:

```txt
Beewaggle -> Firebase Cloud Messaging -> customer device
```

The backend should support:

- Tenant/source-level FCM configuration
- Secure credential storage
- Push task creation
- Just-in-time token submission by plugin/app
- Sending push notifications through Firebase
- Returning invalid tokens to plugin/app
- Recording delivery attempts

Device token ownership:

```txt
Device tokens live in the plugin/app database.
BeeWaggle does not persist FCM device tokens.
BeeWaggle stores only delivery result counts and attempt metadata.
```

No Beewaggle mobile SDK is required in Phase 1.

Future SDKs may automate token collection, token refresh, logout cleanup, and notification open tracking on the client side while still respecting the data ownership model.

## 26. Email Execution Model

Email should be sent by the merchant, not by a Beewaggle-owned email provider.

Decision:

```txt
Backend triggers email.
Plugin/app executes email.
Merchant configures SMTP/provider.
Templates live in backend.
```

WooCommerce:

- The plugin can use WordPress/WooCommerce mail infrastructure or merchant SMTP setup.
- Backend creates an email task.
- Plugin receives or pulls the task.
- Plugin sends the email.
- Plugin reports success/failure.

Shopify:

- Shopify app project must provide the email execution layer.
- Merchant may configure SMTP/provider credentials in the app.
- Backend still owns rule/template/task orchestration.

Email task fields may include:

```txt
id
tenant_id
source_id
delivery_id
recipient_email
subject
html_body
text_body
purpose
metadata
expires_at
```

The backend should not use a global Beewaggle sender account in Phase 1.

## 27. Webhook Channel

Webhooks are Phase 1 machine-to-machine notifications.

Webhook channel should support:

- URL
- HTTP method, likely POST only at first
- Headers
- JSON body template
- Signing secret
- Timeout
- Retry policy
- Delivery logs

Recommended signing:

```txt
X-Beewaggle-Timestamp
X-Beewaggle-Signature
```

Webhook delivery should be disabled or paused after repeated failures if needed.

## 28. Delivery Pipeline

Delivery pipeline:

```txt
event received
event validated
idempotency checked
rules evaluated
template selected/rendered
delivery created
delivery queued
channel execution begins
attempt recorded
result stored
usage updated
analytics updated
```

Delivery states:

```txt
created
queued
processing
sent
failed
cancelled
expired
```

Some channels may support more detail later:

```txt
delivered
opened
clicked
bounced
complained
```

Do not require all channels to support all states.

## 29. Queues

Use BullMQ with Redis.

Possible queues:

```txt
events
deliveries
firebase-push
webhooks
email-tasks
billing-webhooks
cleanup
analytics
```

Keep queues simple at first. Split only when useful for retry policies or operational visibility.

Delivery jobs should include enough IDs to load canonical state from the database, not giant payloads.

## 30. Contacts

The backend should store minimal contact identifiers needed for automation and delivery.

Contact records are not full customer profiles.

Possible fields:

```txt
id
tenant_id
source_id
external_id
email
phone, optional future use
metadata, minimized
created_at
updated_at
deleted_at
```

For Phase 1, contact storage exists mainly to support:

- Device tokens
- Delivery targeting
- Minimal delivery history
- Usage/analytics

The backend should not become a customer data platform.

## 31. Analytics

Phase 1 analytics should be basic.

Track:

- Events received
- Deliveries created
- Deliveries sent
- Deliveries failed
- Channel usage
- Rule usage
- Source usage
- Monthly usage counters

Avoid Phase 1 complexity:

- Revenue attribution
- Cohorts
- A/B testing
- Deep engagement analytics
- Advanced funnels

Analytics data should support billing, support, and basic merchant visibility.

## 32. API Auth

The backend will need multiple auth modes.

Initial auth types:

```txt
source ingestion token
license activation token/key
billing webhook signature
plugin/app API token
admin/internal token, if needed
```

Future auth:

```txt
dashboard user sessions
team member roles
OAuth-style flows
```

Source ingestion tokens should be scoped to a tenant/source and revocable.

Secrets should be stored hashed or encrypted depending on whether they need to be displayed again.

## 33. Security

Security basics:

- Encrypt sensitive credentials at rest.
- Hash license keys and API tokens where possible.
- Use scoped tokens.
- Validate webhook signatures from billing providers.
- Validate source tokens for ingestion.
- Enforce tenant isolation in every query.
- Avoid logging PII or secrets.
- Rate limit ingestion and sensitive endpoints.
- Store minimal data.
- Keep audit logs for sensitive actions.

Sensitive values:

- Firebase service account credentials
- SMTP/provider credentials if ever stored by backend
- Webhook signing secrets
- Source ingestion tokens
- License keys
- Billing provider secrets

## 34. Audit

Audit logs should cover sensitive and commercial actions.

Examples:

```txt
tenant created
source connected
source disconnected
license activated
license revoked
subscription updated
rule created
rule enabled
rule disabled
template changed
channel connection changed
deletion requested
deletion cancelled
deletion completed
```

Audit logs should avoid storing full payloads or unnecessary PII.

## 35. Billing Webhooks

Billing provider webhooks should be handled as external lifecycle updates, not normal commerce sources.

Providers:

- Lemon Squeezy
- Paddle
- Shopify Billing later

Webhook handling should:

- Verify signature
- Store provider event ID
- Enforce idempotency
- Update subscription state
- Update entitlements
- Record billing event
- Avoid duplicate license/subscription changes

## 36. Retention

Exact retention numbers can be finalized later.

The backend should support retention categories:

```txt
normalized events
delivery logs
analytics aggregates
device tokens
contacts
audit logs
billing records
deleted tenant grace period
```

Raw commerce payloads should not be stored by default.

If raw payload storage is ever enabled for debugging, it should be short-lived and redacted.

## 37. Admin And Internal Visibility

A full dashboard is outside this backend repo unless later added separately.

The backend should still expose enough data for future admin/support tools:

- Tenant status
- Source status
- Subscription status
- Usage counters
- Recent events
- Recent delivery failures
- License activation status
- Channel configuration status

Support operations are managed outside this repo, but backend data must make support possible.

## 38. In-Store Notifications

In-store or in-app notifications are not a Phase 1 delivery channel.

There are two possible future meanings:

- Merchant/admin notices inside WooCommerce or Shopify app UI
- Customer-facing notifications inside storefront/mobile app

For now:

- Backend may expose statuses and alerts for plugin/app display.
- Do not build a full in-store notification/inbox system in Phase 1.

## 39. Branding And Localization

Branding and localization are mainly plugin/app-level concerns.

Backend may store minimal values if needed for centralized templates:

```txt
store_name
sender_name
logo_url
default_locale
timezone
currency
```

Do not build a full localization system in Phase 1.

Do not build advanced branding/theming in Phase 1.

## 40. Initial Preset Catalog

Phase 1 preset catalog should be useful but not huge.

Core Store:

```txt
Order Confirmation
Payment Failed
Order Cancelled
Refund Issued
Customer Welcome
Low Stock Alert
High Value Order Alert
```

Shipping & Fulfillment:

```txt
Order Fulfilled
Shipping Label Created
Shipment Created
Tracking Number Added
Order Shipped
Out For Delivery
Order Delivered
Shipment Delayed
Delivery Failed
Pickup Ready
```

Customer Recovery:

```txt
Abandoned Cart Reminder
Back In Stock Notification
```

Marketplace/Vendor:

```txt
Vendor Application Received
Vendor Approved
Vendor Rejected
Vendor New Order
Vendor Order Cancelled
Vendor Fulfillment Reminder
Vendor Shipment Required
Vendor Late Shipment Alert
Vendor Tracking Missing
Vendor Low Stock
Vendor Payout Ready
Vendor Payout Failed
```

Webhooks:

```txt
Send Paid Orders To External System
Send Low Stock To Inventory Tool
Send Delivery Failures To Monitoring Tool
Send Vendor Events To External Ops System
```

The plugin/app decides which presets are shown based on available platform capabilities.

## 41. Future SDKs

SDKs are not Phase 1.

Later SDKs may support:

- Custom e-commerce platforms
- Firebase token registration
- Push notification open tracking
- Event ingestion
- Contact registration
- Consent/eligibility submission

Possible SDKs:

- JavaScript/TypeScript
- PHP
- React Native
- Flutter
- iOS
- Android

For Phase 1, design stable APIs, but do not build SDKs in this backend repo.

## 42. Future Channel Expansion

Later channels:

```txt
whatsapp
slack
teams
discord
telegram
additional SMS and push providers
```

WhatsApp and additional SMS providers are deferred because they add:

- Regional compliance
- Opt-in rules
- Provider costs
- Template approvals
- Sender identity
- Fraud/abuse risk
- Phone number handling

The channel adapter model should allow future channels without changing the core rule/delivery engine.

## 43. Later Platform Expansion

After WooCommerce and Shopify:

- Custom e-commerce platforms
- More commerce platforms
- SaaS platforms
- CRMs
- Project management systems
- ERP systems
- Booking systems
- Healthcare portals
- School systems
- Fintech apps
- Social platforms
- Marketplaces
- IoT systems
- Gaming platforms
- Logistics systems
- Internal enterprise tooling

These should be added as new event packs and integration projects, not as platform-specific branches inside the core backend.

## 44. Non-Goals For Phase 1

Do not build:

- Microservices
- Full campaign engine
- Visual workflow builder
- Full CRM/CDP
- Full analytics suite
- WhatsApp and additional SMS providers
- Public SDKs
- Full consent engine
- Deep WordPress plugin compatibility inside backend
- Full Shopify embedded UI inside backend
- Full localization system
- Full branding/theming system
- Review automation
- Advanced returns/RMA automation

## 45. High-Level Flow

WooCommerce/Shopify event flow:

```txt
commerce event happens
plugin/app normalizes event
plugin/app determines eligibility
plugin/app sends event to backend
backend validates source token
backend checks idempotency
backend stores minimal event data
backend evaluates rules
backend checks subscription/entitlements
backend checks eligibility
backend renders template
backend creates delivery records
backend queues delivery work
backend sends FCM/webhook directly or creates email task
plugin/app executes email task if email channel
delivery results are reported/stored
usage and analytics are updated
```

## 46. Key Technical Decisions

Locked decisions:

- Modular monolith.
- NestJS backend.
- PostgreSQL primary database.
- Redis and BullMQ for queues.
- PM2 single-deployment operation.
- Backend-only repository.
- WooCommerce and Shopify are the only Phase 1 customer-facing sources.
- Backend is platform-agnostic after normalized ingestion.
- Consent/eligibility logic lives in plugin/app projects.
- Backend stores and evaluates rules.
- Rules are defined through plugin/app UI.
- Templates are centrally managed by Beewaggle backend.
- Firebase FCM is a Phase 1 channel.
- No mobile SDK in Phase 1.
- Email is triggered by backend but executed by plugin/app using merchant email setup.
- Webhooks are sent directly by backend.
- Backend manages subscriptions, licenses, entitlements, usage, and billing state.
- WooCommerce Pro likely sold through landing page via Lemon Squeezy or Paddle.
- Deletion requests enter a 30-day grace period.
- Commerce data remains in WooCommerce/Shopify; Beewaggle stores only what it needs.

Open decisions:

- Exact plan names and limits.
- Lemon Squeezy vs Paddle final choice.
- Exact email task transport between backend and plugin/app.
- Exact template rendering responsibilities for edge cases.
- Exact event schema versions and final event names.
- Exact database ORM/migration tool.
- Exact encryption/key management implementation.

## 47. Current Implementation Notes

The current implementation now includes:

- NestJS modular monolith scaffold.
- TypeORM entities for the core domain.
- Initial migration and seed scripts.
- Source-token authentication for plugin/app ingestion endpoints.
- Static `ADMIN_API_TOKEN` bearer authentication for `/v1/admin/*`.
- Tenant, source, rule, template, channel connection, contact, device token, plan, subscription, license, entitlement, event, and delivery endpoint surfaces.
- Tenant relation endpoints for dashboard pages.
- Source relation endpoints for source detail pages.
- Event ingestion with idempotency.
- Rule evaluation and delivery creation.
- Central template rendering.
- Email task polling/result reporting for plugin/app execution.
- Firebase FCM delivery through Firebase Admin SDK.
- Webhook delivery worker.
- Subscription/entitlement checks and monthly delivery usage metering.
- Admin summary and delivery analytics endpoints.
- Focused unit tests for event ingestion, entitlement enforcement, and delivery eligibility.

The current implementation still does not include:

- Real payment provider webhooks.
- Full admin user/role/session management.
- Public SDKs.
- WhatsApp and additional SMS providers.
- Full consent engine inside backend.
- Production-grade analytics beyond simple delivery rollups.

## 48. Summary

Beewaggle backend should start as a focused, modular monolith that powers WooCommerce and Shopify notification automation products.

The backend owns normalized automation: subscriptions, entitlements, events, rules, templates, delivery orchestration, Firebase push, webhooks, usage, analytics, and deletion lifecycle.

The plugin/app projects own platform-specific reality: data extraction, consent/eligibility, platform UX, marketplace plugin compatibility, and merchant-local email execution.

This division keeps Phase 1 commercially useful, technically manageable, and ready for future expansion without starting with unnecessary distributed complexity.
