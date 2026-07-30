import { BillingInterval } from '../../common/enums/billing-interval.enum';
import { JsonObject } from '../../common/types/json-object.type';

export interface DefaultPlanSeed {
  key: string;
  name: string;
  description: string;
  featureKeys: string[];
  limits: JsonObject;
  billingInterval: BillingInterval | null;
}

export const defaultPlans: DefaultPlanSeed[] = [
  {
    key: 'starter',
    name: 'Starter',
    description:
      'Free plan for adding push notifications to an application in minutes.',
    billingInterval: null,
    featureKeys: [
      'manual_push',
    ],
    limits: {
      monthly_deliveries: null,
      active_rules: null,
      sources: 1,
      templates: null,
      event_retention_days: 30,
      delivery_log_retention_days: 30,
    },
  },
  {
    key: 'pro',
    name: 'Pro',
    description:
      'Essential business automation for customer and marketplace communications.',
    billingInterval: BillingInterval.Month,
    featureKeys: [
      'manual_push',
      'email_notifications',
      'webhook_notifications',
      'sms_notifications',
      'phone_verification',
      'two_factor_auth',
      'automated_notifications',
      'registration_notifications',
      'order_confirmed_notifications',
      'flash_sale_notifications',
      'welcome_series',
      'marketplace_in_app_notifications',
      'template_management',
      'template_customization',
      'channel_specific_templates',
    ],
    limits: {
      monthly_deliveries: null,
      active_rules: null,
      sources: null,
      templates: null,
      event_retention_days: 90,
      delivery_log_retention_days: 90,
    },
  },
  {
    key: 'business',
    name: 'Business',
    description:
      'Advanced notification workflows and business automation for larger stores and marketplaces.',
    billingInterval: BillingInterval.Month,
    featureKeys: [
      'manual_push',
      'email_notifications',
      'webhook_notifications',
      'sms_notifications',
      'phone_verification',
      'two_factor_auth',
      'automated_notifications',
      'registration_notifications',
      'order_confirmed_notifications',
      'flash_sale_notifications',
      'welcome_series',
      'marketplace_in_app_notifications',
      'template_management',
      'template_customization',
      'channel_specific_templates',
      'shipping_notifications',
      'low_stock_notifications',
      'out_of_stock_notifications',
      'back_in_stock_notifications',
      'price_drop_alerts',
      'coupon_notifications',
      'conditions',
      'event_filtering',
      'scheduling',
      'delayed_notifications',
      'segmentation',
      'customer_segments',
      'vendor_segments',
      'custom_audiences',
      'rfq_tender_workflows',
      'custom_events',
      'api_triggered_notifications',
      'third_party_integration_events',
      'advanced_analytics',
      'delivery_tracking',
      'open_tracking',
      'click_tracking',
      'audit_history',
      'advanced_workflows',
    ],
    limits: {
      monthly_deliveries: null,
      active_rules: null,
      sources: null,
      templates: null,
      event_retention_days: 365,
      delivery_log_retention_days: 365,
      audit_retention_days: 365,
    },
  },
];
