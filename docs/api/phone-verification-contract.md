# BeeWaggle Phone Verification Contract

Phone verification and login 2FA use BeeWaggle's OTP flow over SMS transport,
but they are not normal notification automation.

The plugin owns the site/mobile UI and auth/session flow. BeeWaggle owns OTP
generation, hashing, expiry, attempt limits, SMS provider dispatch, and
verification decision.

Authentication:

```http
X-Beewaggle-Source-Token: <sourceToken>
```

## Start Verification

```http
POST /v1/phone-verifications/start
```

Request:

```json
{
  "phone": "97433554481",
  "externalContactId": "customer_205",
  "purpose": "phone_verification",
  "channelConnectionId": "optional-sms-channel-id",
  "messageTemplate": "Your verification code is {{code}}",
  "metadata": {
    "flow": "checkout_phone_verification"
  }
}
```

Notes:

- `phone` is required.
- `purpose` is optional and defaults to `phone_verification`.
- Supported purposes are `phone_verification` and `login_2fa`.
- `externalContactId` is optional but recommended.
- `channelConnectionId` is optional. If omitted, BeeWaggle uses the first active
  SMS channel for the source, falling back to a global tenant SMS channel.
- `messageTemplate` is optional and may only use `{{code}}`.

Response:

```json
{
  "id": "verification-id",
  "tenantId": "tenant-id",
  "sourceId": "source-id",
  "phone": "97433554481",
  "externalContactId": "customer_205",
  "purpose": "phone_verification",
  "status": "pending",
  "attemptCount": 0,
  "maxAttempts": 5,
  "expiresAt": "2026-07-30T10:15:00.000Z",
  "sentAt": "2026-07-30T10:05:00.000Z",
  "verifiedAt": null,
  "createdAt": "2026-07-30T10:05:00.000Z",
  "updatedAt": "2026-07-30T10:05:00.000Z"
}
```

## Start Login 2FA

Use the same endpoint with a different purpose:

```http
POST /v1/phone-verifications/start
```

Request:

```json
{
  "phone": "97433554481",
  "externalContactId": "customer_205",
  "purpose": "login_2fa",
  "messageTemplate": "Your Tendeal login code is {{code}}"
}
```

For `login_2fa`, the site/auth plugin must keep the pending login session and
only complete login after BeeWaggle confirms the OTP.

## Confirm Verification

```http
POST /v1/phone-verifications/confirm
```

Request:

```json
{
  "verificationId": "verification-id",
  "code": "123456"
}
```

Success response:

```json
{
  "id": "verification-id",
  "phone": "97433554481",
  "externalContactId": "customer_205",
  "purpose": "login_2fa",
  "status": "verified",
  "attemptCount": 1,
  "maxAttempts": 5,
  "verifiedAt": "2026-07-30T10:06:00.000Z"
}
```

## Get Status

```http
GET /v1/phone-verifications/:id
```

Returns the public verification state without exposing the OTP or code hash.
