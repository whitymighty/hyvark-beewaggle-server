# Beewaggle Business Overview

## 1. Product Summary

Beewaggle is the backend operating layer behind notification automation products for commerce businesses.

For the current agreed split between backend, plugin/app, dashboard, and future
clients, read [BeeWaggle System Logic](system-logic.md).

The first commercial products are the WooCommerce plugin and Shopify app. Most customers will experience Beewaggle through those plugin/app interfaces, not as a standalone backend system. Beewaggle helps stores automate important customer and operational notifications across selected channels, beginning with Firebase app push notifications, email, and webhooks.

The current pricing model is capability-based. See [BeeWaggle Subscription Plans](subscription-plans.md) for the current Starter, Pro, and Business plan definitions.

The long-term vision is broader: Beewaggle can evolve into a notification automation layer for many business systems, including SaaS platforms, CRMs, booking systems, ERP systems, marketplaces, healthcare portals, school systems, logistics systems, fintech apps, gaming platforms, IoT systems, and internal enterprise tools.

However, the first phase is intentionally narrow:

- WooCommerce
- Shopify
- E-commerce events
- Email
- Firebase Cloud Messaging push notifications
- Webhooks
- SMS through Ooredoo REST for the current early integration need

WhatsApp, custom platforms, and non-commerce verticals are planned for later phases.

## 2. Core Positioning

The customer-facing products should be positioned as:

> Notification automation for e-commerce stores, starting with WooCommerce and Shopify.

The backend itself should not be the main commercial object for Phase 1. It is the infrastructure behind the WooCommerce plugin and Shopify app. Most users should not need to understand sources, event streams, queues, delivery orchestration, or the backend architecture.

The product should not be marketed initially as a generic automation platform for every business system. That broader potential exists, but the first commercial wedge should be specific, store-owner friendly, and easy to understand.

Example positioning:

> Install the plugin or app, connect your store, and automate customer updates through email, app push, and webhooks without duplicating your commerce database.

## 3. Primary Customer Segments

### Phase 1 Customers

The first customers are:

- WooCommerce store owners
- Shopify store owners
- Agencies managing WooCommerce or Shopify stores
- E-commerce businesses with mobile apps that need Firebase push notifications
- Stores that want better notification automation without adopting a large marketing suite

### Later Customer Segments

Later expansion may include:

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

These markets should not influence Phase 1 scope beyond keeping the product model flexible.

## 4. Commercial Strategy

For Phase 1, commercialization happens primarily through the WooCommerce plugin and Shopify app.

The Beewaggle backend is the shared engine behind those products. It owns rules, delivery, usage, entitlements, consent enforcement, analytics, subscription management, and billing state, but it should not be presented to most customers as a separate technical system.

The commercial promise should be framed around outcomes:

- Better store notifications
- Easier automation
- Less manual follow-up
- Cleaner customer communication
- Minimal data duplication
- Native WooCommerce/Shopify installation experience

### WooCommerce

The WooCommerce plugin should use a free/pro model.

The free version can act as the entry point:

- Connect a WooCommerce store to Beewaggle
- Send core store events to Beewaggle
- Support basic notifications
- Provide limited usage
- Encourage upgrade to unlock advanced automation and higher limits

The pro plugin experience or paid plan can unlock:

- More notification volume
- More active rules
- More templates
- More stores
- Advanced event types
- Firebase push notifications
- Advanced analytics
- Higher retention
- Premium support
- Branding removal, if applicable

The actual enforcement of paid features should happen in the Beewaggle backend. The WordPress plugin can expose or hide UI based on plan status, but the backend must remain the source of truth for entitlements.

The Pro version should likely be sold through the Beewaggle landing page rather than only through WordPress. This gives Beewaggle direct control over positioning, pricing, checkout, license delivery, plan education, and upgrade flows.

Likely payment platforms:

- Lemon Squeezy
- Paddle

Both are useful options because they can act as merchant of record, which reduces the operational burden around taxes, VAT, invoices, and international payments.

The landing page should therefore become a commercial asset, not only a marketing brochure. It should explain the WooCommerce plugin, compare Free vs Pro, handle checkout, and guide users back into installation or license activation.

### Shopify

The Shopify app should use tiered plans.

Example tiers:

- Starter
- Growth
- Pro
- Enterprise

Tiers may be based on:

- Monthly delivery volume
- Number of connected stores
- Number of active rules
- Available channels
- Analytics depth
- Retention period
- Support level
- Branding removal

Shopify billing can later map into Beewaggle internal plans and entitlements.

Shopify sales may follow a different path from WooCommerce because Shopify apps commonly use Shopify-native billing. The backend should still normalize the resulting plan into Beewaggle entitlements.

### Landing Page And Sales Website

Beewaggle will likely need a separate landing page website.

The landing page should support:

- Product positioning
- WooCommerce Free vs Pro comparison
- Pro checkout
- License/account activation
- Shopify app installation entry point
- Documentation entry points
- Trust/privacy messaging
- Support/contact flow

For the first commercial phase, the landing page is especially important for selling the WooCommerce Pro plugin.

The website itself is a separate project. This backend should provide the APIs and subscription records needed to support purchases, activation, subscription status, renewal/cancellation state, plan changes, entitlement enforcement, and usage limits.

### Internal Billing Principle

Regardless of sales channel, the backend should normalize commercial access into internal plans, features, limits, and usage.

Examples:

- WooCommerce free/pro license
- Lemon Squeezy or Paddle purchase/subscription
- Shopify monthly tier
- Manual enterprise plan
- Future Stripe subscription

All should resolve to the same internal entitlement model.

The backend will likely handle subscription management as the source of truth for product access. External payment platforms may process checkout, tax, invoices, and payment lifecycle events, but Beewaggle should store the normalized subscription state.

Backend subscription responsibilities:

- Track active, trialing, past due, cancelled, expired, and manually granted access
- Map external purchases to internal plans
- Process payment-provider webhooks
- Update entitlements when subscriptions change
- Enforce plan limits and feature access
- Track renewal and cancellation status
- Support license activation for WooCommerce Pro
- Support Shopify billing state when Shopify plans are introduced
- Provide subscription status to plugins, apps, and future dashboards

## 5. Product Boundary

This project covers the backend only.

Separate projects will cover:

- WooCommerce plugin
- Shopify app
- Admin/dashboard UI
- Marketing website
- Documentation website
- Future SDKs
- Future marketplace apps

The backend should expose the APIs and contracts needed by those projects, but should not contain their client-facing implementation.

From a business perspective, the backend is not the first product surface. The first product surfaces are:

- WooCommerce plugin
- Shopify app

The backend should remain mostly invisible to normal store owners. It should make the plugin/app feel seamless, reliable, and native to the platform they already use.

## 6. Integration Philosophy

Beewaggle should receive the same normalized stream regardless of where the data came from.

Examples:

- WooCommerce plugin
- Shopify app
- Future custom SDK
- Future marketplace app

Each client-facing integration is responsible for understanding its own platform. The backend should receive normalized events, contacts, consent states, device tokens, and source metadata.

This means:

- The WooCommerce plugin handles WordPress and plugin-specific complexity.
- The Shopify app handles Shopify-specific complexity.
- Future SDKs handle custom platform integration.
- The backend handles automation, delivery, billing, consent enforcement, and analytics.

## 7. Platform Scope

### Phase 1

Phase 1 focuses only on:

- WooCommerce
- Shopify

Custom platforms will come later.

Non-e-commerce platforms will come after custom e-commerce support.

### Why This Narrowing Matters

The system could eventually support many platforms, but trying to support all of them immediately would make the product difficult to ship, sell, and support.

The first goal is to prove the commercial value in e-commerce, where notification use cases are clear and urgent.

## 8. Data And Privacy Position

Privacy and security are part of the product strategy.

Beewaggle should not try to mirror the customer’s store database.

The guiding principle:

> Commerce data remains in the commerce platform. Automation state lives in Beewaggle.

For WooCommerce, customer and order data remain primarily in WordPress/WooCommerce.

For Shopify, customer and order data remain primarily in Shopify.

Beewaggle should only receive and store the minimum data needed to:

- Evaluate rules
- Render notification templates
- Send notifications
- Track delivery status
- Enforce consent
- Measure usage
- Provide basic analytics
- Support billing and troubleshooting

Beewaggle should avoid storing:

- Full customer profiles
- Full order histories
- Full addresses
- Full product catalogs
- Payment details
- Card data
- Unnecessary metadata

This should become a commercial trust message:

> Beewaggle does not duplicate your commerce database. It processes minimal event data for notification automation.

## 9. Contact And Consent Strategy

Consent is a major product concern, especially as Beewaggle expands into marketing-style notifications.

Beewaggle should distinguish between:

- Transactional notifications
- Marketing notifications

Transactional notifications include:

- Order confirmation
- Payment failed
- Shipping update
- Delivery update
- Refund update
- Account or security alerts

Marketing notifications include:

- Abandoned cart recovery
- Discounts
- Product recommendations
- Winback campaigns
- Promotional messages

The WooCommerce plugin and Shopify app should extract contact and consent information where available, normalize it, and send it to Beewaggle.

For WordPress, the plugin may need to detect marketplace, CRM, newsletter, or consent plugins. That detection and mapping belongs in the plugin project, not in the backend.

The backend should enforce final consent decisions consistently.

If consent is unknown:

- Transactional messages may be allowed depending on policy and channel.
- Marketing messages should be blocked unless explicit opt-in is known.

## 10. WordPress Plugin Compatibility Strategy

The WordPress ecosystem is fragmented. Beewaggle should not promise seamless compatibility with every plugin from day one.

The realistic promise is:

> Works out of the box with WooCommerce and selected popular marketplace/consent plugins, with fallback mapping for custom setups.

The WooCommerce plugin should eventually support adapters for popular plugins.

Possible future adapter categories:

- Marketplace plugins
- Form plugins
- Newsletter plugins
- CRM plugins
- Consent/privacy plugins

Examples may include:

- Dokan
- WCFM Marketplace
- WC Vendors
- MultiVendorX
- Contact Form 7
- Gravity Forms
- WPForms
- Fluent Forms
- MailPoet
- FluentCRM
- Complianz
- CookieYes

This compatibility work belongs to the WooCommerce plugin project. The backend should only receive normalized data.

## 11. Core Notification Channels

### Phase 1 Channels

Phase 1 channels:

- Firebase Cloud Messaging push notifications
- Email
- Webhook

Firebase push notifications are included from the beginning because they are tied to the project’s origin use case.

### Later Channels

Later channels:

- WhatsApp
- Additional SMS providers beyond Ooredoo
- Slack
- Microsoft Teams
- Discord
- Telegram
- Additional push providers

WhatsApp remains deferred. SMS started with Ooredoo REST because of the current integration need, but more SMS providers should still be added carefully because they bring compliance, provider, cost, opt-in, regional, and deliverability complexity.

## 12. Firebase Push Notification Strategy

Firebase Cloud Messaging should be supported as a first-class notification channel in Phase 1.

However, Beewaggle should not start with a mobile SDK.

The first version should support Firebase push without storing device tokens in Beewaggle.

Example flow:

1. Customer app gets an FCM token.
2. Plugin/app stores the token locally.
3. Beewaggle creates a push task when rules match.
4. Plugin/app submits local tokens just-in-time for that push task.
5. Beewaggle sends through Firebase Cloud Messaging and returns invalid tokens.

Future SDKs may automate:

- Token collection
- Token refresh
- Logout cleanup
- Notification open tracking
- App/device metadata

Possible future SDKs:

- React Native
- Flutter
- iOS
- Android
- Web push

## 13. Event Strategy

Phase 1 should focus on canonical e-commerce events.

Potential event names:

- commerce.order.created
- commerce.order.paid
- commerce.order.failed
- commerce.order.cancelled
- commerce.order.refunded
- commerce.order.fulfilled
- commerce.order.shipped
- commerce.order.delivered
- commerce.customer.created
- commerce.cart.abandoned
- commerce.product.low_stock

WooCommerce and Shopify should both map their native events into the same Beewaggle event model.

The backend should automate against the canonical event, not against platform-specific event structures.

## 14. Rules And Automation Scope

Phase 1 automation should stay simple.

Example rule:

> When commerce.order.created happens, if the order total is greater than 100, send an email template and a push notification.

Phase 1 should support:

- Event-based triggers
- Basic conditions
- Template selection
- Channel selection
- Optional delivery delay
- Enable/disable state
- Usage and entitlement enforcement

Phase 1 should avoid:

- Complex visual workflow builders
- Multi-branch journeys
- Campaign orchestration
- Advanced segmentation
- Deep attribution
- AI-driven optimization

Those may come later.

## 15. Analytics Scope

Phase 1 analytics should be basic and operational.

Useful initial analytics:

- Sent count
- Failed count
- Delivery attempts
- Channel breakdown
- Rule breakdown
- Source breakdown
- Usage against plan limits

Advanced analytics can come later:

- Revenue attribution
- Conversion attribution
- A/B testing
- Customer journeys
- Cohort analysis
- Predictive optimization

## 16. Operational And Support Expectations

Even though the first deployment should be simple, Beewaggle needs enough operational visibility to support paying customers.

Business-facing support needs:

- See whether a store/source is connected
- See whether events are being received
- See whether notifications are being delivered
- See failed deliveries and reasons
- See billing/plan status
- See usage levels
- Help customers diagnose missing events or blocked notifications

This does not require a full admin dashboard in Phase 1, but the backend should produce the information that a future dashboard can display.

## 17. What Beewaggle Is Not In Phase 1

Beewaggle Phase 1 is not:

- A general automation platform
- A full marketing automation suite
- A CRM
- A customer data platform
- A replacement for WooCommerce or Shopify data
- A full campaign builder
- A full analytics suite
- A universal WordPress plugin compatibility layer
- A microservices platform
- A mobile SDK product

This clarity protects the product from early scope creep.

## 18. Expansion Path

The expansion path should be deliberate.

### Phase 1

- WooCommerce
- Shopify
- Email
- Firebase push
- Webhook
- Basic rules
- Basic templates
- Basic analytics
- Billing/entitlement foundation

### Phase 2

- WhatsApp
- Additional SMS providers beyond Ooredoo
- More WooCommerce marketplace/consent plugin adapters
- Better Shopify app experience
- Abandoned cart improvements
- More analytics
- Public dashboard/admin UI

### Phase 3

- Custom e-commerce SDKs
- More commerce platforms
- React Native or Flutter SDK for push
- Advanced rules
- Segmentation
- Campaign-like flows

### Phase 4

- SaaS platforms
- CRMs
- Booking systems
- Logistics systems
- Other vertical event packs

## 19. Strategic Principles

Beewaggle should follow these product principles:

- Start with e-commerce, not every platform.
- Start with WooCommerce and Shopify, not every commerce system.
- Keep customer commerce data in the commerce platform.
- Store only what is needed for notification automation.
- Commercialize the plugin/app experience first, not the backend as a standalone product.
- Keep the backend mostly invisible to normal store owners.
- Let plugins/apps handle platform-specific complexity.
- Let the backend enforce automation, consent, delivery, usage, and billing.
- Use one normalized stream for all integrations.
- Treat Firebase push as a first-class Phase 1 channel.
- Keep WhatsApp deferred and keep SMS provider expansion incremental.
- Build commercial packaging into the product early.
- Avoid overbuilding workflows, analytics, and SDKs before demand is proven.

## 20. Summary

Beewaggle should begin as the backend engine behind focused e-commerce notification automation products for WooCommerce and Shopify.

Its first commercial advantage is delivered through the WooCommerce plugin and Shopify app: helping stores automate important notifications while minimizing data exposure. The backend should own automation, delivery, consent enforcement, billing, usage, and analytics, while separate plugin/app projects handle platform-specific extraction and the customer-facing experience.

The first phase should be narrow enough to launch, but structured enough to expand later into more channels, custom platforms, and eventually non-commerce verticals.
