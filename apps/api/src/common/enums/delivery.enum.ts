export enum DeliveryStatus {
  Created = 'created',
  Queued = 'queued',
  Processing = 'processing',
  Sent = 'sent',
  Failed = 'failed',
  Cancelled = 'cancelled',
  Expired = 'expired',
}

export enum DeliveryAttemptStatus {
  Pending = 'pending',
  Succeeded = 'succeeded',
  Failed = 'failed',
}
