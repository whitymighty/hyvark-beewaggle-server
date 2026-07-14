# BeeWaggle Subscription Plans

BeeWaggle uses a capability-based pricing model.

The platform does not rely on notification credits, event quotas, or artificial usage caps. Plans unlock progressively more powerful notification capabilities and automation features.

Backend representation:

- Features are stored as rows.
- Plans select feature rows.
- Anything not selected on the plan is unavailable.
- `limits` remains only for practical numeric boundaries such as source count or retention days.

Progression:

```txt
Starter (Free)
↓
Pro
↓
Business
```

## Starter

Starter is free.

Positioning:

> Add push notifications to your application in minutes.

Purpose:

- Adoption channel
- Developer onboarding
- Brand awareness
- Future conversion funnel

Features:

- Manual push notifications
- Broadcast notifications
- Push title/body/image support
- Firebase project configuration
- Push task polling
- Just-in-time token submission from plugin/app storage
- Invalid token reporting
- Customer-facing notifications only
- Basic notification history
- Basic delivery status
- Single application/site

Excluded:

- Automated notifications
- Email notifications
- Webhook notifications
- Vendor notifications
- Marketplace notifications
- Scheduling
- Conditions
- Segmentation
- Custom events
- Analytics

## Pro

Positioning:

> Automate essential customer and marketplace communications.

Pro introduces automated notifications and marketplace support.

Includes everything from Starter.

Customer notification automations:

- User registration
- Order confirmed
- Flash sale started
- Welcome series

Channels:

- Push notifications
- Email notifications
- Webhook notifications

Marketplace support:

- Marketplace notifications are supported as in-app notifications.
- Examples include vendor approved/rejected, new vendor order, product approved/rejected, and withdrawal requested/approved/rejected.

Templates:

- Template management
- Template customization
- Channel-specific templates

Excluded:

- Conditions
- Segmentation
- Scheduled notifications
- Delayed notifications
- Multi-step notification chains
- Inventory notifications
- Price drop alerts
- Coupon notifications
- RFQ workflows
- Tender workflows
- Custom events
- Advanced analytics

## Business

Positioning:

> Build advanced notification workflows and business automation.

Business provides advanced notification automation and business engagement capabilities for larger stores, marketplaces, and organizations.

Includes everything from Pro.

Commerce notifications:

- Order shipped
- Order delivered
- Low stock
- Out of stock
- Back in stock
- Coupon received
- Coupon expiring
- Price drop alerts

Advanced notification logic:

- Conditions
- Event filtering
- Conditional execution

Scheduling:

- Scheduled notifications
- Delayed notifications

Marketplace and B2B workflows:

- RFQ created
- Vendor invited
- Quote submitted
- Quote updated
- Quote accepted
- Quote rejected
- Tender awarded

Custom events:

- Custom event definitions
- API-triggered notifications
- Third-party integration events

Segmentation:

- Customer segments
- Vendor segments
- Custom audiences

Analytics:

- Delivery tracking
- Open tracking
- Click tracking
- Extended notification logs
- Audit history

Advanced automation:

- Multi-step notification chains
- Advanced notification workflows

## Capability Summary

| Feature | Starter | Pro | Business |
|---|---:|---:|---:|
| Firebase Integration | Yes | Yes | Yes |
| All BeeWaggle SDKs | Yes | Yes | Yes |
| Device Token Management | Yes | Yes | Yes |
| Manual Push Notifications | Yes | Yes | Yes |
| Customer Broadcast Notifications | Yes | Yes | Yes |
| Basic Logs | Yes | Yes | Yes |
| Push Notifications | Yes | Yes | Yes |
| Email Notifications | No | Yes | Yes |
| Webhook Notifications | No | Yes | Yes |
| SMS Notifications | No | Yes | Yes |
| Automated Notifications | No | Yes | Yes |
| Registration Notifications | No | Yes | Yes |
| Order Confirmed Notifications | No | Yes | Yes |
| Flash Sale Notifications | No | Yes | Yes |
| Welcome Series | No | Yes | Yes |
| Marketplace In-App Notifications | No | Yes | Yes |
| Inventory Notifications | No | No | Yes |
| Price Drop Alerts | No | No | Yes |
| Coupon Notifications | No | No | Yes |
| Conditions | No | No | Yes |
| Scheduling | No | No | Yes |
| Segmentation | No | No | Yes |
| RFQ/Tender Workflows | No | No | Yes |
| Custom Events | No | No | Yes |
| Advanced Analytics | No | No | Yes |
| Multi-Step Automation | No | No | Yes |

## Backend Representation

Seeded plan keys:

```txt
starter
pro
business
```

The backend represents plan access as feature flags and capability values, not notification credits.

Usage counters may still exist for operational visibility, abuse prevention, and analytics, but plan progression should not be based on notification credits or artificial event quotas.
