export enum SubscriptionStatus {
  Trialing = 'trialing',
  Active = 'active',
  PastDue = 'past_due',
  Cancelled = 'cancelled',
  Expired = 'expired',
  Paused = 'paused',
  ManualGrant = 'manual_grant',
}

export enum LicenseStatus {
  Active = 'active',
  Inactive = 'inactive',
  Revoked = 'revoked',
  Expired = 'expired',
}
