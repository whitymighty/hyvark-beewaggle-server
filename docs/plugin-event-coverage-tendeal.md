# Tendeal Plugin Event Coverage

Derived from `assets/tendeal_notification_templates.json`.

Format:

```text
eventType | audience | channels
```

## Events

```text
commerce.account.customer.registration.completed | customer | email, firebase_push
commerce.account.email.verification.required | customer | email, firebase_push
commerce.account.email.verification.required | vendor | email, firebase_push
commerce.account.mobile.verification.required | customer | sms
commerce.account.mobile.verification.required | vendor | sms
commerce.account.new.login.detected | customer | email, firebase_push
commerce.account.new.login.detected | vendor | email, firebase_push
commerce.account.password.changed | customer | email, firebase_push
commerce.account.password.changed | vendor | email, firebase_push
commerce.account.password.reset.requested | customer | email
commerce.account.password.reset.requested | vendor | email
commerce.account.vendor.account.approved | vendor | email, firebase_push
commerce.account.vendor.account.requires.information | vendor | email, firebase_push
commerce.account.vendor.registration.received | vendor | email, firebase_push
commerce.account.vendor.registration.rejected | vendor | email
commerce.admin.delivery.sla.breach | admin | email
commerce.admin.high.value.order.received | admin | email
commerce.admin.new.dispute.opened | admin | email
commerce.admin.new.vendor.registration | admin | email
commerce.admin.payment.exception | admin | email
commerce.admin.tender.or.rfq.technical.failure | admin | email
commerce.admin.vendor.order.response.delay | admin | email
commerce.cart.abandoned.cart.reminder | customer | email, firebase_push
commerce.compliance.commercial.registration.expiry.reminder | vendor | email, firebase_push
commerce.compliance.contract.expiry.reminder | admin | email, firebase_push
commerce.compliance.contract.expiry.reminder | vendor | email, firebase_push
commerce.compliance.contract.signed | admin | email
commerce.compliance.contract.signed | vendor | email
commerce.compliance.contract.uploaded | vendor | email, firebase_push
commerce.compliance.vendor.account.reactivated | vendor | email, firebase_push
commerce.compliance.vendor.account.restricted | vendor | email, firebase_push
commerce.customization.custom.design.approval.required | customer | email, firebase_push
commerce.customization.custom.design.approved | vendor | firebase_push
commerce.customization.new.customization.request | vendor | email, firebase_push
commerce.customization.quotation.received | customer | email, firebase_push
commerce.customization.request.submitted | customer | email, firebase_push
commerce.dispute.opened | admin | email, firebase_push
commerce.dispute.opened | customer | email, firebase_push
commerce.dispute.opened | vendor | email, firebase_push
commerce.dispute.resolved | customer | email, firebase_push
commerce.dispute.resolved | vendor | email, firebase_push
commerce.dispute.response.required | customer | email, firebase_push
commerce.dispute.response.required | vendor | email, firebase_push
commerce.finance.new.invoice.available | customer | email
commerce.finance.new.invoice.available | vendor | email
commerce.finance.settlement.completed | vendor | email, firebase_push
commerce.finance.settlement.failed | admin | email, firebase_push
commerce.finance.settlement.failed | vendor | email, firebase_push
commerce.finance.settlement.initiated | vendor | email, firebase_push
commerce.marketing.coupon.expiring.soon | customer | firebase_push
commerce.marketing.coupon.issued | customer | email, firebase_push
commerce.marketing.new.offer.available | customer | email, firebase_push
commerce.marketing.new.vendor.joined | customer | firebase_push
commerce.message.new.message.received | customer | firebase_push
commerce.message.new.message.received | vendor | firebase_push
commerce.order.accepted.by.vendor | customer | firebase_push
commerce.order.being.prepared | customer | firebase_push
commerce.order.cancellation.request.received | customer | firebase_push
commerce.order.cancelled | customer | email, firebase_push
commerce.order.delayed | customer | email, firebase_push
commerce.order.delivered | customer | email, firebase_push
commerce.order.delivery.attempt.failed | customer | firebase_push, sms
commerce.order.driver.approaching | customer | firebase_push, sms
commerce.order.handed.to.delivery.partner | customer | firebase_push
commerce.order.out.for.delivery | customer | firebase_push, sms
commerce.order.partially.fulfilled | customer | email, firebase_push
commerce.order.payment.failed | customer | email, firebase_push
commerce.order.payment.pending | customer | email, firebase_push
commerce.order.payment.successful | customer | email, firebase_push
commerce.order.placed.successfully | customer | email, firebase_push
commerce.order.ready.for.pickup | customer | firebase_push, sms
commerce.order.shipped | customer | email, firebase_push
commerce.pre.order.availability.updated | customer | email, firebase_push
commerce.pre.order.confirmed | customer | email, firebase_push
commerce.product.approved | vendor | firebase_push
commerce.product.low.stock.alert | vendor | firebase_push
commerce.product.out.of.stock | vendor | email, firebase_push
commerce.product.rejected | vendor | email, firebase_push
commerce.product.wishlist.product.back.in.stock | customer | firebase_push
commerce.product.wishlist.product.price.reduced | customer | firebase_push
commerce.refund.completed | customer | email, firebase_push
commerce.refund.initiated | customer | email, firebase_push
commerce.return.approved | customer | email, firebase_push
commerce.return.new.return.request | vendor | email, firebase_push
commerce.return.rejected | customer | email, firebase_push
commerce.return.request.submitted | customer | email, firebase_push
commerce.return.returned.item.received | customer | firebase_push
commerce.review.new.product.review | vendor | firebase_push
commerce.review.request | customer | email, firebase_push
commerce.review.vendor.response.to.review | customer | firebase_push
commerce.rfq.award.accepted | buyer | email, firebase_push
commerce.rfq.award.declined | admin | email, firebase_push
commerce.rfq.award.declined | buyer | email, firebase_push
commerce.rfq.clarification.received | buyer | email, firebase_push
commerce.rfq.clarification.received | vendor | email, firebase_push
commerce.rfq.closed | buyer | email, firebase_push
commerce.rfq.closed | vendor | email, firebase_push
commerce.rfq.deadline.reminder | vendor | email, firebase_push
commerce.rfq.new.quotation.received | buyer | email, firebase_push
commerce.rfq.new.rfq.received | vendor | email, firebase_push
commerce.rfq.quotation.not.selected | vendor | email
commerce.rfq.quotation.selected | vendor | email, firebase_push
commerce.rfq.quotation.submitted | vendor | email
commerce.rfq.quotation.updated | buyer | firebase_push
commerce.rfq.submitted.successfully | buyer | email, firebase_push
commerce.support.team.responded | customer | email, firebase_push
commerce.support.team.responded | vendor | email, firebase_push
commerce.support.ticket.closed | customer | email, firebase_push
commerce.support.ticket.closed | vendor | email, firebase_push
commerce.support.ticket.created | customer | email, firebase_push
commerce.support.ticket.created | vendor | email, firebase_push
commerce.system.app.update.available | mobile_users | firebase_push
commerce.system.scheduled.maintenance | all_users | email, firebase_push
commerce.system.service.restored | all_users | firebase_push
commerce.tender.addendum.published | vendor | email, firebase_push
commerce.tender.awarded | vendor | email, firebase_push
commerce.tender.cancelled | tender_owner | email, firebase_push
commerce.tender.cancelled | vendor | email, firebase_push
commerce.tender.closed | tender_owner | email, firebase_push
commerce.tender.closed | vendor | email, firebase_push
commerce.tender.deadline.extended | vendor | email, firebase_push
commerce.tender.deadline.reminder | vendor | email, firebase_push
commerce.tender.new.tender.available | vendor | email, firebase_push
commerce.tender.new.tender.proposal.received | tender_owner | email, firebase_push
commerce.tender.participation.result | vendor | email
commerce.tender.private.tender.invitation | vendor | email, firebase_push
commerce.tender.proposal.submitted | vendor | email
commerce.tender.published | tender_owner | email, firebase_push
commerce.vendor.order.customer.cancelled.order | vendor | firebase_push
commerce.vendor.order.driver.arriving.for.pickup | vendor | firebase_push, sms
commerce.vendor.order.new.order.received | vendor | email, firebase_push
commerce.vendor.order.order.acceptance.deadline.expired | admin | email, firebase_push
commerce.vendor.order.order.acceptance.deadline.expired | vendor | email, firebase_push
commerce.vendor.order.order.acceptance.reminder | vendor | email, firebase_push
commerce.vendor.order.order.delivered.to.customer | vendor | firebase_push
commerce.vendor.order.pickup.scheduled | vendor | firebase_push
```

## Summary

- Event/audience combinations: 136
- Channels covered: email, firebase_push, sms
