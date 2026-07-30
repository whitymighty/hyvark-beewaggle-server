export interface DefaultFeatureSeed {
  key: string;
  name: string;
  category: string;
  description?: string;
}

export const defaultFeatures: DefaultFeatureSeed[] = [
  {
    key: 'manual_push',
    name: 'Manual Push Notifications',
    category: 'notifications',
  },
  {
    key: 'email_notifications',
    name: 'Email Notifications',
    category: 'channels',
  },
  {
    key: 'webhook_notifications',
    name: 'Webhook Notifications',
    category: 'channels',
  },
  {
    key: 'sms_notifications',
    name: 'SMS Notifications',
    category: 'channels',
  },
  {
    key: 'phone_verification',
    name: 'Phone Verification',
    category: 'verification',
  },
  {
    key: 'two_factor_auth',
    name: 'Two-Factor Authentication',
    category: 'verification',
  },
  {
    key: 'automated_notifications',
    name: 'Automated Notifications',
    category: 'automation',
  },
  {
    key: 'registration_notifications',
    name: 'Registration Notifications',
    category: 'automation',
  },
  {
    key: 'order_confirmed_notifications',
    name: 'Order Confirmed Notifications',
    category: 'automation',
  },
  {
    key: 'flash_sale_notifications',
    name: 'Flash Sale Notifications',
    category: 'automation',
  },
  {
    key: 'welcome_series',
    name: 'Welcome Series',
    category: 'automation',
  },
  {
    key: 'marketplace_in_app_notifications',
    name: 'Marketplace In-App Notifications',
    category: 'marketplace',
  },
  {
    key: 'shipping_notifications',
    name: 'Shipping Notifications',
    category: 'commerce',
  },
  {
    key: 'low_stock_notifications',
    name: 'Low Stock Notifications',
    category: 'commerce',
  },
  {
    key: 'out_of_stock_notifications',
    name: 'Out Of Stock Notifications',
    category: 'commerce',
  },
  {
    key: 'back_in_stock_notifications',
    name: 'Back In Stock Notifications',
    category: 'commerce',
  },
  {
    key: 'price_drop_alerts',
    name: 'Price Drop Alerts',
    category: 'commerce',
  },
  {
    key: 'coupon_notifications',
    name: 'Coupon Notifications',
    category: 'commerce',
  },
  {
    key: 'conditions',
    name: 'Conditions',
    category: 'logic',
  },
  {
    key: 'event_filtering',
    name: 'Event Filtering',
    category: 'logic',
  },
  {
    key: 'scheduling',
    name: 'Scheduling',
    category: 'logic',
  },
  {
    key: 'delayed_notifications',
    name: 'Delayed Notifications',
    category: 'logic',
  },
  {
    key: 'rfq_tender_workflows',
    name: 'RFQ/Tender Workflows',
    category: 'b2b',
  },
  {
    key: 'custom_events',
    name: 'Custom Events',
    category: 'integrations',
  },
  {
    key: 'api_triggered_notifications',
    name: 'API Triggered Notifications',
    category: 'integrations',
  },
  {
    key: 'third_party_integration_events',
    name: 'Third Party Integration Events',
    category: 'integrations',
  },
  {
    key: 'customer_segments',
    name: 'Customer Segments',
    category: 'audience',
  },
  {
    key: 'vendor_segments',
    name: 'Vendor Segments',
    category: 'audience',
  },
  {
    key: 'custom_audiences',
    name: 'Custom Audiences',
    category: 'audience',
  },
  {
    key: 'delivery_tracking',
    name: 'Delivery Tracking',
    category: 'analytics',
  },
  {
    key: 'open_tracking',
    name: 'Open Tracking',
    category: 'analytics',
  },
  {
    key: 'click_tracking',
    name: 'Click Tracking',
    category: 'analytics',
  },
  {
    key: 'advanced_analytics',
    name: 'Advanced Analytics',
    category: 'analytics',
  },
  {
    key: 'audit_history',
    name: 'Audit History',
    category: 'analytics',
  },
  {
    key: 'template_management',
    name: 'Template Management',
    category: 'templates',
  },
  {
    key: 'template_customization',
    name: 'Template Customization',
    category: 'templates',
  },
  {
    key: 'channel_specific_templates',
    name: 'Channel Specific Templates',
    category: 'templates',
  },
  {
    key: 'advanced_workflows',
    name: 'Advanced Workflows',
    category: 'automation',
  },
];
