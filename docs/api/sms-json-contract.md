# BeeWaggle SMS JSON Contract

This document defines the SMS JSON shapes shared with plugin/app projects.

The plugin/app does not call SMS providers directly. It talks to BeeWaggle.
BeeWaggle sends SMS through the configured backend provider adapter.

Current first SMS provider:

```txt
ooredoo_rest
```

## 1. Channel Connection

Create an SMS channel connection in BeeWaggle:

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
    "messageType": "Latin",
    "defDate": "",
    "blink": false,
    "flash": false,
    "private": false
  },
  "metadata": {}
}
```

Field notes:

```txt
credentials.customerId     Ooredoo customer/account ID
credentials.username       Ooredoo BMS username
credentials.password       Ooredoo BMS password
settings.originator        Approved sender ID
settings.usernameSeparator "tilde" or "space"
settings.baseUrl           Defaults to https://messaging.ooredoo.qa
settings.endpointPath      Defaults to /bms/api/v1/sms
settings.messageType       Latin, ArabicWithLatinNumbers, or ArabicWithArabicNumbers
```

BeeWaggle encrypts `credentials`.

## 2. SMS Template

SMS templates live in BeeWaggle:

```txt
POST /v1/templates
```

Request:

```json
{
  "tenantId": "uuid",
  "ruleId": "uuid",
  "key": "order_confirmed_sms",
  "name": "Order Confirmed SMS",
  "channelType": "sms",
  "purpose": "transactional",
  "locale": "default",
  "body": "Your order {{ data.order.number }} is confirmed.",
  "payload": {},
  "metadata": {},
  "active": true
}
```

For SMS, BeeWaggle uses `body` as the message text.

## 3. Rule Action

SMS rule action:

```json
{
  "channelType": "sms",
  "templateId": "uuid",
  "channelConnectionId": "uuid"
}
```

## 4. Normalized Event Requirements

The plugin/app sends normal BeeWaggle events:

```txt
POST /v1/events
```

For SMS, include:

```json
{
  "recipient": {
    "externalId": "customer_123",
    "email": "buyer@example.com",
    "phone": "974XXXXXXXX"
  },
  "eligibility": [
    {
      "channel": "sms",
      "purpose": "transactional",
      "status": "allowed",
      "reason": "woocommerce_transactional_sms"
    }
  ]
}
```

Phone format:

```txt
974XXXXXXXX
```

The plugin/app should normalize local phone numbers before sending the event.

## 5. BeeWaggle To Ooredoo REST Body

BeeWaggle currently sends this JSON body to Ooredoo REST:

```json
{
  "originator": "STORE",
  "smsText": "Your order 10045 is confirmed.",
  "recipientPhone": "974XXXXXXXX",
  "messageType": "Latin",
  "defDate": "",
  "blink": false,
  "flash": false,
  "private": false,
  "metadata": {}
}
```

This may need adjustment after testing against Ooredoo's imported `api.json`.

## 6. Status Refresh

Refresh Ooredoo status for an SMS delivery:

```txt
POST /v1/deliveries/:deliveryId/status-refresh
POST /v1/deliveries/:deliveryId/status-refresh?detailed=true
```

Admin equivalent:

```txt
POST /v1/admin/deliveries/:deliveryId/status-refresh
POST /v1/admin/deliveries/:deliveryId/status-refresh?detailed=true
```

BeeWaggle calls:

```txt
GET /bms/api/v1/sms/{id}
GET /bms/api/v1/sms/{id}/detailed
```

`{id}` is the provider message ID/account log GUID returned by Ooredoo when the
SMS was sent.

Response:

```json
{
  "delivery": {},
  "providerMessageId": "guid",
  "providerStatus": "delivered",
  "rawResponse": {}
}
```

BeeWaggle stores the status response in delivery metadata and records a delivery
attempt for the status check.

## 7. Plugin Summary

The plugin/app must:

- Check `sms_notifications` before showing SMS UI.
- Include `recipient.phone` in events that can send SMS.
- Include SMS eligibility.
- Never call Ooredoo directly.
- Never store Ooredoo credentials.

BeeWaggle owns:

- Ooredoo credentials.
- SMS templates.
- SMS rules.
- SMS provider requests.
- SMS status refresh.
