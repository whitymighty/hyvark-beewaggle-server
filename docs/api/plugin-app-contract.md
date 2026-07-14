# BeeWaggle WordPress Plugin API Contract

This contract defines how the WordPress/WooCommerce plugin talks to the
BeeWaggle backend.

All endpoints are prefixed with:

```txt
/v1
```

## Plugin Responsibilities

The plugin owns the WordPress-side integration work:

- Read WooCommerce and marketplace plugin data.
- Read local consent and eligibility.
- Normalize events before sending them to BeeWaggle.
- Store `tenantId`, `sourceId`, and `sourceToken` locally.
- Execute email tasks using the merchant's WordPress/site email setup.
- Hide or show UI based on backend subscription features.

The backend owns:

- Tenant/source identity.
- Source token validation.
- Feature entitlement checks.
- Rules.
- Templates.
- Delivery creation.
- Push/webhook delivery.
- Email task generation.

## Authentication

Source-facing endpoints use a source token.

The plugin may pass the token with either header:

```txt
Authorization: Bearer <sourceToken>
```

or:

```txt
X-Beewaggle-Source-Token: <sourceToken>
```

Raw source tokens are only returned at source creation or token rotation time.
The backend stores only token hashes.

## Stored Plugin Settings

The plugin should store these values in WordPress options:

```json
{
  "apiBaseUrl": "http://localhost:3000/v1",
  "tenantId": "uuid",
  "sourceId": "uuid",
  "sourceToken": "bw_src_...",
  "licenseKey": "bw_lic_...",
  "connectedAt": "2026-06-16T10:00:00.000Z"
}
```

The plugin must never expose `sourceToken` in public HTML or browser JavaScript.

## Setup Flow

Current implemented flow:

1. Create tenant.
2. Create WooCommerce source.
3. Store returned source token.
4. Activate license if the plugin is Pro.
5. Read subscription status.
6. Configure channels, rules, and templates as needed.

Recommended future simplification:

```txt
POST /v1/connect/woocommerce
```

That endpoint does not exist yet. For now the plugin should use the endpoints
below.

## Create Tenant

```txt
POST /v1/tenants
```

Request:

```json
{
  "name": "Example Store",
  "primaryEmail": "merchant@example.com",
  "metadata": {
    "source": "wordpress_plugin",
    "wordpressSiteUrl": "https://store.example.com"
  }
}
```

Response:

```json
{
  "id": "uuid",
  "name": "Example Store",
  "primaryEmail": "merchant@example.com",
  "metadata": {},
  "createdAt": "2026-06-16T10:00:00.000Z",
  "updatedAt": "2026-06-16T10:00:00.000Z"
}
```

## Create WooCommerce Source

```txt
POST /v1/sources
```

Request:

```json
{
  "tenantId": "uuid",
  "type": "commerce",
  "provider": "woocommerce",
  "name": "Example Store",
  "externalRef": "https://store.example.com",
  "domain": "store.example.com",
  "defaultCurrency": "USD",
  "timezone": "America/New_York",
  "locale": "en_US",
  "capabilities": {
    "woocommerce": true,
    "marketplacePlugin": "dokan"
  },
  "metadata": {
    "wordpressVersion": "6.5.0",
    "woocommerceVersion": "8.9.0",
    "pluginVersion": "1.0.0"
  }
}
```

Response:

```json
{
  "source": {
    "id": "uuid",
    "tenantId": "uuid",
    "type": "commerce",
    "provider": "woocommerce",
    "name": "Example Store",
    "externalRef": "https://store.example.com",
    "status": "active"
  },
  "sourceToken": "bw_src_..."
}
```

The plugin must store:

- `tenantId`
- `source.id`
- `sourceToken`

## Rotate Source Token

Use this if the token is compromised or the merchant reconnects.

```txt
POST /v1/sources/:sourceId/tokens/rotate
```

Response:

```json
{
  "sourceId": "uuid",
  "sourceToken": "bw_src_..."
}
```

The plugin must replace the old local token immediately.

## Disconnect Source

```txt
POST /v1/sources/:sourceId/disconnect
```

The plugin should call this when the merchant disconnects BeeWaggle from the
site.

## Activate License

Used for paid WordPress plugin installs.

```txt
POST /v1/subscriptions/licenses/activate
```

Request:

```json
{
  "licenseKey": "bw_lic_...",
  "tenantId": "uuid",
  "sourceId": "uuid",
  "siteUrl": "https://store.example.com"
}
```

Response:

```json
{
  "id": "uuid",
  "licenseId": "uuid",
  "tenantId": "uuid",
  "sourceId": "uuid",
  "siteUrl": "https://store.example.com",
  "lastSeenAt": "2026-06-16T10:00:00.000Z",
  "activatedAt": "2026-06-16T10:00:00.000Z"
}
```

## Subscription Status

The plugin should call this after setup and periodically in the admin area.

```txt
GET /v1/subscriptions/status?tenantId=<tenantId>
```

Response:

```json
{
  "plan": {
    "id": "uuid",
    "key": "pro",
    "name": "Pro"
  },
  "subscriptionStatus": "active",
  "features": {
    "manual_push": true,
    "email_notifications": true,
    "webhook_notifications": true,
    "automated_notifications": true,
    "order_confirmed_notifications": true
  },
  "limits": {
    "sources": null,
    "event_retention_days": 90
  },
  "overrides": {},
  "usage": {}
}
```

Feature keys are the source of truth for UI access. Missing keys mean disabled.

## Feature Keys

Current seeded feature keys:

```txt
manual_push
email_notifications
webhook_notifications
automated_notifications
registration_notifications
order_confirmed_notifications
flash_sale_notifications
welcome_series
marketplace_in_app_notifications
shipping_notifications
low_stock_notifications
out_of_stock_notifications
back_in_stock_notifications
price_drop_alerts
coupon_notifications
conditions
event_filtering
scheduling
delayed_notifications
rfq_tender_workflows
custom_events
api_triggered_notifications
third_party_integration_events
customer_segments
vendor_segments
custom_audiences
delivery_tracking
open_tracking
click_tracking
advanced_analytics
audit_history
template_management
template_customization
channel_specific_templates
advanced_workflows
```

## Channel Connections

Channel connections tell BeeWaggle which delivery channels exist for a tenant.

### Firebase Push

```txt
POST /v1/channel-connections
```

Request:

```json
{
  "tenantId": "uuid",
  "sourceId": "uuid",
  "type": "firebase_push",
  "provider": "firebase_fcm",
  "name": "Main Mobile App",
  "credentials": {
    "project_id": "firebase-project-id",
    "client_email": "firebase-adminsdk@example.iam.gserviceaccount.com",
    "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
  },
  "settings": {},
  "metadata": {}
}
```

Requires feature:

```txt
manual_push
```

### Email

Email is executed by the plugin, but the backend still needs a channel
connection so rules can target email.

```txt
POST /v1/channel-connections
```

Request:

```json
{
  "tenantId": "uuid",
  "sourceId": "uuid",
  "type": "email",
  "provider": "merchant_email",
  "name": "WordPress Mail",
  "credentials": {},
  "settings": {
    "executor": "wordpress_plugin"
  },
  "metadata": {}
}
```

Requires feature:

```txt
email_notifications
```

For plugin-executed email, credentials are not required. The plugin may omit
`credentials` or send an empty object; BeeWaggle treats an empty credentials
object as no credentials.

### SMS - Ooredoo REST

SMS is sent by BeeWaggle through the configured provider. The plugin does not
communicate with Ooredoo directly.

```txt
POST /v1/channel-connections
```

Request:

```json
{
  "tenantId": "uuid",
  "sourceId": "uuid",
  "type": "sms",
  "provider": "ooredoo_rest",
  "name": "Ooredoo Business SMS",
  "credentials": {
    "customerId": "123",
    "username": "apiuser",
    "password": "secret"
  },
  "settings": {
    "originator": "STORE",
    "usernameSeparator": "tilde",
    "baseUrl": "https://messaging.ooredoo.qa",
    "endpointPath": "/bms/api/v1/sms",
    "messageType": "Latin"
  },
  "metadata": {}
}
```

Requires feature:

```txt
sms_notifications
```

See [BeeWaggle SMS JSON Contract](sms-json-contract.md) for the exact SMS
schema shared with plugin/app projects.

### Webhook

```txt
POST /v1/channel-connections
```

Request:

```json
{
  "tenantId": "uuid",
  "sourceId": "uuid",
  "type": "webhook",
  "provider": "webhook",
  "name": "External Webhook",
  "settings": {
    "url": "https://example.com/webhooks/beewaggle"
  },
  "metadata": {}
}
```

Requires feature:

```txt
webhook_notifications
```

## Templates

Templates live centrally in BeeWaggle. The plugin may list or display them, but
template source of truth is the backend.

Useful endpoints:

```txt
GET  /v1/sources/:sourceId/templates
GET  /v1/templates?tenantId=<tenantId>
POST /v1/templates
PATCH /v1/templates/:templateId
```

Email template example:

```json
{
  "tenantId": "uuid",
  "ruleId": "uuid",
  "key": "order_confirmed_email",
  "name": "Order Confirmed Email",
  "channelType": "email",
  "purpose": "transactional",
  "locale": "default",
  "subject": "Order {{ data.order.number }} confirmed",
  "htmlBody": "<p>Thanks for your order.</p>",
  "textBody": "Thanks for your order.",
  "metadata": {}
}
```

Push template example:

```json
{
  "tenantId": "uuid",
  "ruleId": "uuid",
  "key": "order_confirmed_push",
  "name": "Order Confirmed Push",
  "channelType": "firebase_push",
  "purpose": "transactional",
  "locale": "default",
  "title": "Order confirmed",
  "body": "Order {{ data.order.number }} is confirmed",
  "payload": {
    "orderId": "{{ data.order.id }}"
  },
  "metadata": {}
}
```

## Rules

Rules define which event triggers which notification action.

Useful endpoints:

```txt
GET  /v1/sources/:sourceId/rules
POST /v1/rules
PATCH /v1/rules/:ruleId
POST /v1/rules/:ruleId/enable
POST /v1/rules/:ruleId/disable
```

Request:

```json
{
  "tenantId": "uuid",
  "sourceId": "uuid",
  "name": "Order confirmed email",
  "eventType": "commerce.order.confirmed",
  "purpose": "transactional",
  "status": "enabled",
  "conditions": [],
  "actions": [
    {
      "channelType": "email",
      "templateId": "uuid",
      "channelConnectionId": "uuid"
    }
  ],
  "delaySeconds": 0,
  "priority": 0,
  "presetKey": "order_confirmed",
  "metadata": {}
}
```

## Event Ingestion

```txt
POST /v1/events
```

Requires source token.

Request:

```json
{
  "schemaVersion": "2026-05-01",
  "idempotencyKey": "woocommerce:https://store.example.com:order:10045:confirmed",
  "eventType": "commerce.order.confirmed",
  "occurredAt": "2026-06-16T10:00:00.000Z",
  "subjectType": "order",
  "subjectExternalId": "10045",
  "recipient": {
    "externalId": "customer_123",
    "email": "buyer@example.com",
    "phone": "+15555555555"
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
      "currency": "USD"
    },
    "customer": {
      "id": "123",
      "firstName": "Jane",
      "lastName": "Buyer"
    }
  },
  "metadata": {
    "wordpressHook": "woocommerce_order_status_processing"
  }
}
```

Response:

```json
{
  "id": "uuid",
  "duplicate": false
}
```

The plugin must provide a stable `idempotencyKey`. Re-sending the same event
with the same key should be safe.

## Initial WooCommerce Event Types

Use these event type keys first:

```txt
user.registered
commerce.order.confirmed
commerce.flash_sale.started
commerce.welcome_series.started
commerce.order.shipped
commerce.order.delivered
commerce.inventory.low_stock
commerce.inventory.out_of_stock
commerce.inventory.back_in_stock
commerce.price_drop.detected
commerce.coupon.received
commerce.coupon.expiring
marketplace.vendor.approved
marketplace.vendor.rejected
marketplace.vendor.order_created
marketplace.product.approved
marketplace.product.rejected
marketplace.withdrawal.requested
marketplace.withdrawal.approved
marketplace.withdrawal.rejected
b2b.rfq.created
b2b.vendor.invited
b2b.quote.submitted
b2b.quote.updated
b2b.quote.accepted
b2b.quote.rejected
b2b.tender.awarded
```

The plugin may send fewer event types depending on the active plan and installed
marketplace plugin.

## Consent And Eligibility

Consent lives in WordPress/plugin land. The plugin must send eligibility per
event.

Eligibility item shape:

```json
{
  "channel": "email",
  "purpose": "transactional",
  "status": "allowed",
  "reason": "woocommerce_transactional_email"
}
```

Allowed values:

```txt
channel: email, firebase_push, sms, webhook
purpose: transactional, marketing, operational
status: allowed, denied, unknown
```

The backend should only create/send deliveries that satisfy the event
eligibility and the tenant's active plan.

## Push Task Polling

Device tokens are stored locally by the WordPress plugin. BeeWaggle must not
store FCM device tokens.

Push deliveries are generated by BeeWaggle, then the plugin submits local
tokens just-in-time for that delivery.

List queued push tasks:

```txt
GET /v1/push-tasks?limit=25
```

Requires source token.

Response:

```json
[
  {
    "id": "uuid",
    "tenantId": "uuid",
    "sourceId": "uuid",
    "channelType": "firebase_push",
    "purpose": "transactional",
    "status": "queued",
    "recipient": {
      "externalId": "customer_123"
    },
    "renderedContent": {
      "title": "Order confirmed",
      "body": "Order 10045 is confirmed",
      "payload": {
        "orderId": "10045"
      }
    },
    "metadata": {}
  }
]
```

Send a queued push task:

```txt
POST /v1/push-tasks/:deliveryId/send
```

Request:

```json
{
  "tokens": ["fcm-token-1", "fcm-token-2"],
  "metadata": {
    "executor": "wordpress_plugin"
  }
}
```

Response:

```json
{
  "delivery": {},
  "successCount": 1,
  "failureCount": 1,
  "invalidTokens": ["fcm-token-2"],
  "failedTokens": [
    {
      "token": "fcm-token-2",
      "errorCode": "messaging/registration-token-not-registered",
      "errorMessage": "Requested entity was not found."
    }
  ]
}
```

The plugin should remove invalid tokens from the local WordPress database.
BeeWaggle records counts and status only; it does not persist submitted tokens.

## Email Task Polling

Email deliveries are generated by BeeWaggle and executed by WordPress.

List queued email tasks:

```txt
GET /v1/email-tasks?limit=25
```

Requires source token.

Response:

```json
[
  {
    "id": "uuid",
    "tenantId": "uuid",
    "sourceId": "uuid",
    "channelType": "email",
    "purpose": "transactional",
    "status": "queued",
    "recipient": {
      "email": "buyer@example.com"
    },
    "renderedContent": {
      "subject": "Order 10045 confirmed",
      "htmlBody": "<p>Thanks for your order.</p>",
      "textBody": "Thanks for your order."
    },
    "metadata": {}
  }
]
```

Report result:

```txt
POST /v1/email-tasks/:deliveryId/result
```

Success:

```json
{
  "status": "sent",
  "metadata": {
    "providerMessageId": "wp_mail:local-id"
  }
}
```

Failure:

```json
{
  "status": "failed",
  "metadata": {
    "error": "wp_mail returned false"
  }
}
```

The backend verifies that the delivery belongs to the authenticated source.

## Read Source Data

The plugin may use these endpoints for admin screens:

```txt
GET /v1/sources/:sourceId
GET /v1/sources/:sourceId/rules
GET /v1/sources/:sourceId/templates
GET /v1/sources/:sourceId/channel-connections
GET /v1/sources/:sourceId/events
GET /v1/sources/:sourceId/deliveries
```

## Error Handling

Expected HTTP behavior:

```txt
400 invalid request payload
401 missing or invalid source token
403 feature unavailable or limit reached
404 resource not found
409 conflict, duplicate, expired license, or activation limit reached
500 unexpected backend error
```

Plugin behavior:

- Retry network failures with backoff.
- Do not retry permanent `400` validation failures.
- Show reconnect UI on `401`.
- Show upgrade messaging on `403`.
- Keep event ingestion idempotent.

## Local Development Values

Default local backend:

```txt
http://localhost:3000/v1
```

Typical setup order:

```txt
npm run migration:run
npm run seed
npm run start:dev
```

The WordPress plugin should be configurable so local, staging, and production
API base URLs can be switched without code changes.
