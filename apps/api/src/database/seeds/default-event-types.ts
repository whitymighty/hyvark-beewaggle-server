import { EventPurpose } from '../../common/enums/event.enum';

export interface DefaultEventTypeSeed {
  key: string;
  category: string;
  defaultPurpose: EventPurpose;
}

export const defaultEventTypes: DefaultEventTypeSeed[] = [
  {
    key: 'commerce.order.created',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.order.paid',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.order.confirmed',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.order.payment_failed',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.order.cancelled',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.order.refunded',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.order.fulfilled',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.created',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.label_created',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.tracking_added',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.in_transit',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.out_for_delivery',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.delivered',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.delayed',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.delivery_failed',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.shipment.pickup_ready',
    category: 'shipping',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.customer.created',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.user.registered',
    category: 'commerce',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'commerce.customer.welcome_series_started',
    category: 'commerce',
    defaultPurpose: EventPurpose.Marketing,
  },
  {
    key: 'commerce.cart.abandoned',
    category: 'commerce',
    defaultPurpose: EventPurpose.Marketing,
  },
  {
    key: 'commerce.flash_sale.started',
    category: 'promotions',
    defaultPurpose: EventPurpose.Marketing,
  },
  {
    key: 'commerce.coupon.received',
    category: 'promotions',
    defaultPurpose: EventPurpose.Marketing,
  },
  {
    key: 'commerce.coupon.expiring',
    category: 'promotions',
    defaultPurpose: EventPurpose.Marketing,
  },
  {
    key: 'commerce.product.price_dropped',
    category: 'promotions',
    defaultPurpose: EventPurpose.Marketing,
  },
  {
    key: 'commerce.product.low_stock',
    category: 'inventory',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'commerce.product.out_of_stock',
    category: 'inventory',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'commerce.product.back_in_stock',
    category: 'inventory',
    defaultPurpose: EventPurpose.Marketing,
  },
  {
    key: 'marketplace.vendor.application_created',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'marketplace.vendor.approved',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.vendor.rejected',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.vendor.order_created',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.vendor.order_cancelled',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.vendor.fulfillment_pending',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'marketplace.vendor.shipment_required',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'marketplace.vendor.shipment_late',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'marketplace.vendor.tracking_missing',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'marketplace.vendor.payout_ready',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.vendor.payout_failed',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.product.approved',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.product.rejected',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.withdrawal.requested',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'marketplace.withdrawal.approved',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'marketplace.withdrawal.rejected',
    category: 'marketplace',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'b2b.rfq.created',
    category: 'b2b',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'b2b.rfq.vendor_invited',
    category: 'b2b',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'b2b.rfq.quote_submitted',
    category: 'b2b',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'b2b.rfq.quote_updated',
    category: 'b2b',
    defaultPurpose: EventPurpose.Operational,
  },
  {
    key: 'b2b.rfq.quote_accepted',
    category: 'b2b',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'b2b.rfq.quote_rejected',
    category: 'b2b',
    defaultPurpose: EventPurpose.Transactional,
  },
  {
    key: 'b2b.tender.awarded',
    category: 'b2b',
    defaultPurpose: EventPurpose.Transactional,
  },
];
