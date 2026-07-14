# Ooredoo MessageManager BMS SMS/MMS Webservice API Summary

This document summarizes the two provided Ooredoo Business Messaging System (BMS) integration files:

- `Ooredoo MessageManager SMS MMS Webservice API - 2025.pdf`
- `Working example for XML format - 2025.txt`

Purpose: give Codex enough implementation context to build or update a WordPress/WooCommerce plugin that sends SMS through Ooredoo BMS.

---

## 1. Base Endpoint

Primary secure endpoint:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx
```

Unsecured endpoint also exists in the documentation:

```text
http://messaging.ooredoo.qa/bms/soap/Messenger.asmx
```

Use HTTPS.

The API is SOAP-based, but several functions have HTTP GET aliases. For WordPress/PHP integration, the HTTP aliases are simpler unless full SOAP is required.

---

## 2. Recommended First Integration Path

Use this HTTP GET endpoint first:

```text
GET https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_SendSms
```

It sends normal SMS without needing to generate SOAP envelopes.

Example shape:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_SendSms?customerID=xxx&userName=xxx&userPassword=xxxxxx&originator=xxxx&smsText=Hello&recipientPhone=974NNNNNNNN&messageType=Latin&defDate=&blink=false&flash=false&Private=false
```

Important: URL-encode all query parameter values, especially `smsText`, `originator`, and password.

---

## 3. Authentication / Account Parameters

These credentials are used directly in most requests.

| Parameter | Meaning |
|---|---|
| `customerID` / `customer_id` | Unique customer account ID in Ooredoo BMS |
| `userName` / `user_id` | Username under the customer account |
| `userPassword` / `password` | Password for that user |
| `originator` / `title` | Sender ID shown on recipient handset |

Notes:

- One customer account can have multiple users.
- Each user can have separate originators.
- Passwords should avoid `#` and `%` according to the working example note.
- Originator must already be approved/configured, otherwise API can reject the send.

---

## 4. Sending SMS via HTTP_SendSms

Endpoint:

```text
GET /bms/soap/Messenger.asmx/HTTP_SendSms
```

Full URL:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_SendSms
```

Query parameters:

| Parameter | Required | Example | Notes |
|---|---:|---|---|
| `customerID` | Yes | `123` | Customer account ID |
| `userName` | Yes | `apiuser` | BMS username |
| `userPassword` | Yes | `secret` | BMS password |
| `originator` | Yes | `SHOPNAME` | Approved sender ID |
| `smsText` | Yes | `Your order is confirmed` | Must be URL-encoded |
| `recipientPhone` | Yes | `974NNNNNNNN` | One or multiple numbers separated by commas |
| `messageType` | Yes | `Latin` | See message type section |
| `defDate` | Yes | empty or `yyyyMMddhhmmss` | Empty for immediate delivery; GMT for scheduled delivery |
| `blink` | Yes | `false` | Nokia-era blinking SMS feature |
| `flash` | Yes | `false` | `true` means flash SMS, not saved to recipient inbox |
| `Private` | Yes | `false` | Controls account statement visibility |

Example single-recipient English SMS:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_SendSms?customerID=xxx&userName=xxx&userPassword=xxxxxx&originator=SHOP&smsText=Hello&recipientPhone=974NNNNNNNN&messageType=Latin&defDate=&blink=false&flash=false&Private=false
```

Example multi-recipient English SMS:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_SendSms?customerID=xxx&userName=xxx&userPassword=xxxxxx&originator=SHOP&smsText=Hello&recipientPhone=974NNNNNNNN,974NNNNNNNN,974NNNNNNNN&messageType=Latin&defDate=&blink=false&flash=false&Private=false
```

The working example says multiple recipients are supported up to 20 numbers in a single request.

---

## 5. Message Types / Language

For `HTTP_SendSms`, use:

| Message Type | Use case |
|---|---|
| `Latin` | English / Latin characters |
| `ArabicWithArabicNumbers` | Arabic text with Arabic numerals like `٠١٢٣٤٥٦٧٨٩` |
| `ArabicWithLatinNumbers` | Arabic text with Latin numerals like `123456789` |

Arabic example:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_SendSms?customerID=xxxx&userName=xxxxx&userPassword=yyyyyy&originator=SHOP&smsText=السلام عليكم&recipientPhone=974NNNNNNNN&messageType=ArabicWithArabicNumbers&defDate=&blink=false&flash=false&Private=false
```

Implementation note:

- Always UTF-8 encode Arabic text.
- Always URL-encode the final query string.

---

## 6. Scheduled / Deferred Delivery

Parameter:

```text
defDate
```

Rules:

1. Empty value means immediate delivery.
2. Scheduled delivery expects GMT time, not Qatar time.
3. Format must be:

```text
yyyyMMddhhmmss
```

Qatar time is GMT+3, so:

```text
GMT = Qatar Time - 3 hours
```

Example:

If desired delivery is `8-Feb-2012 18:48:00` Qatar time, send:

```text
20120208154800
```

because GMT is `15:48:00`.

Example scheduled request:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_SendSms?customerID=xxx&userName=xxx&userPassword=xxxxxx&originator=SHOP&smsText=Scheduled%20SMS&recipientPhone=974NNNNNNNN&messageType=Latin&defDate=20140224070200&blink=false&flash=false&Private=false
```

---

## 7. Sending Bulk SMS via SendSmsXml

Endpoint:

```text
GET https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/SendSmsXml?xml=<XML_PAYLOAD>
```

This is useful for bulk messages and templated/personalized SMS.

Basic XML shape:

```xml
<?xml version='1.0' encoding='UTF-8'?>
<request>
  <bulk_msg>
    <customer_id>xxx</customer_id>
    <user_id>xxx</user_id>
    <password>xxxxxx</password>
    <delivery_report>1</delivery_report>
    <message>
      <title>ORIGINATOR</title>
      <lang_id>0</lang_id>
      <body>Hello</body>
      <values>
        <msg_id>1</msg_id>
        <mobile_no>974NNNNNNNN</mobile_no>
      </values>
    </message>
  </bulk_msg>
</request>
```

Full URL example:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/SendSmsXml?xml=<?xml version='1.0' encoding='UTF-8'?><request><bulk_msg><customer_id>xxx</customer_id><user_id>xxx</user_id><password>xxxxxx</password><delivery_report>1</delivery_report><message><title>ORIGINATOR</title><lang_id>0</lang_id><body>Hello</body><values><msg_id>1</msg_id><mobile_no>974NNNNNNNN</mobile_no></values></message></bulk_msg></request>
```

Implementation note:

- In real code, build XML safely and URL-encode it as the `xml` query parameter.
- For message body with special characters, use CDATA.

---

## 8. Bulk XML Parameters

| XML Node | Meaning |
|---|---|
| `customer_id` | Customer account ID |
| `user_id` | BMS username |
| `password` | BMS user password |
| `validity_period` | Optional validity period in days/hours/minutes |
| `delivery_report` | `1` to request delivery report, `0` otherwise |
| `title` | Originator / sender ID |
| `lang_id` | `0` for Latin, `8` in working example for Arabic. PDF also mentions `1` for Arabic in one section, so confirm in testing. |
| `body` | SMS text/content |
| `values` | Recipient-specific block |
| `msg_id` | Incremental message counter/id per recipient |
| `mobile_no` | Recipient phone number |
| `param id="n"` | Personalization value for template placeholders |

Personalized XML example from the API reference:

```xml
<?xml version='1.0' encoding='UTF-8'?>
<request>
  <bulk_msg>
    <customer_id>74</customer_id>
    <user_id>u74</user_id>
    <password>123</password>
    <validity_period status="y">
      <day>2</day>
      <hours>3</hours>
      <mins>10</mins>
    </validity_period>
    <delivery_report>0</delivery_report>
    <message>
      <title>o74</title>
      <lang_id>0</lang_id>
      <body><![CDATA[Dear ~1~, your salary for the month of July is ~2~ ~3~.]]></body>
      <values>
        <msg_id>1</msg_id>
        <mobile_no>375296509492</mobile_no>
        <param id="1"><![CDATA[Deepak]]></param>
        <param id="2"><![CDATA[QAR]]></param>
        <param id="3"><![CDATA[18764.50]]></param>
      </values>
      <values>
        <msg_id>2</msg_id>
        <mobile_no>375296509493</mobile_no>
        <param id="1"><![CDATA[Prashanth]]></param>
        <param id="2"><![CDATA[USD]]></param>
        <param id="3"><![CDATA[10890.00]]></param>
      </values>
    </message>
  </bulk_msg>
</request>
```

---

## 9. Delivery Report Flag

In XML API:

```xml
<delivery_report>1</delivery_report>
```

Meaning:

| Value | Meaning |
|---|---|
| `1` | Delivery report requested |
| `0` | No delivery report requested |

Delivery report statuses can include delivered, buffered, and not delivered.

---

## 10. Send Response Format

Typical successful response:

```xml
<?xml version="1.0" encoding="utf-8" ?>
<SendResult xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://pmmsoapmessenger.com/">
  <Result>OK</Result>
  <RejectedNumbers />
  <TransactionID>dfd83369-9b37-44ed-a592-3e0f2921dafd</TransactionID>
  <NetPoints>POSTPAID</NetPoints>
</SendResult>
```

Important fields:

| Field | Meaning |
|---|---|
| `Result` | `OK` on success, otherwise error/failure text |
| `RejectedNumbers` | Numbers rejected by BMS |
| `TransactionID` | Store this for delivery status lookup |
| `NetPoints` | Credit/balance info, often `POSTPAID` |

Plugin should store `TransactionID` against the WooCommerce order note / SMS log row.

---

## 11. Getting SMS/MMS Status

SOAP function:

```text
GetSmsStatus(SoapUser user, String transactionID, Boolean detailed)
```

HTTP alias:

```text
GET /bms/soap/Messenger.asmx/HTTP_GetSmsStatus?customerID=string&userName=string&userPassword=string&transactionID=string&detailed=string
```

Full URL:

```text
https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_GetSmsStatus?customerID=xxx&userName=xxx&userPassword=xxxxxx&transactionID=TRANSACTION_ID&detailed=true
```

Expected SOAP-style response contains:

```xml
<GetSmsStatusResult>
  <Statistics>xml</Statistics>
  <Details>xml</Details>
  <NetPoints>string</NetPoints>
</GetSmsStatusResult>
```

Use `detailed=true` when recipient-level statuses are needed.

---

## 12. Other SOAP / HTTP Functions in PDF

The PDF documents these functions:

| Function | Purpose | HTTP Alias |
|---|---|---|
| `Authenticate` | Authenticate user and get originators/credit info | `HTTP_Authenticate` |
| `SendSms` | Send normal SMS | `HTTP_SendSms` |
| `SendSmsXML` | Send bulk/personalized SMS XML | `SendSmsXml` endpoint |
| `SendBinarySms` | Send binary SMS | `HTTP_SendBinarySms` |
| `SendMMS` | Send MMS using MM7 byte data | None shown as simple GET |
| `GetSmsStatus` | Get SMS/MMS status by transaction ID | `HTTP_GetSmsStatus` |
| `InboxProcessing` | List/fetch/delete inbox SMS/MMS | `HTTP_InboxProcessing` |
| `KeepAlive` | Keep session/service alive | `HTTP_KeepAlive` |
| `SendServiceSms` | Send service SMS with service name/url | Not recommended for basic use |

For WooCommerce order notifications, only these are likely needed:

1. `HTTP_SendSms`
2. `SendSmsXml` if bulk/personalization is needed
3. `HTTP_GetSmsStatus` if delivery tracking is required
4. `HTTP_Authenticate` optionally for credential/originator validation

---

## 13. Inbox Processing

SOAP function:

```text
InboxProcessing(SoapUser user, String operation, String messageId)
```

HTTP alias:

```text
GET /bms/soap/Messenger.asmx/HTTP_InboxProcessing?customerID=string&userName=string&userPassword=string&operation=string&messageId=string
```

Operations:

| Operation | Meaning |
|---|---|
| `list-all` | List all inbox SMS/MMS metadata |
| `list-new` | List new inbox SMS/MMS metadata |
| `fetch-all` | Fetch all messages with content; marks as read |
| `fetch-new` | Fetch new messages with content; marks as read |
| `fetch-id` | Fetch specific message(s) by ID; multiple IDs separated by semicolon |
| `kill-all` | Delete all inbox messages |
| `kill-old` | Delete already fetched/read messages |
| `kill-id` | Delete specific message(s) by ID; multiple IDs separated by semicolon |

Likely not needed for one-way WooCommerce notifications unless inbound shortcode/inbox handling is required.

---

## 14. Phone Number Rules

- Local Qatar numbers may not require `974` according to the working example.
- For safer integration, store and send normalized international format where possible: `974XXXXXXXX`.
- Multiple recipients for HTTP sending are comma-separated.
- TXT states up to 20 recipients in a single SOAP/HTTP request.
- PDF says recipient numbers are separated by commas for `SendSms`.

---

## 15. Error Codes / Common Failures

Important documented errors:

| Error | Meaning |
|---|---|
| `401.1 FAILURE` | Too many unsuccessful login attempts |
| `403.2 FAILURE` | User account blocked/deactivated |
| `403.3 FAILURE` | Customer blocked/deactivated |
| `403.4 FAILURE` | Insufficient prepaid credit |
| `403.5 FAILURE` | Customer has no originator configured |
| `404.2 FAILURE` | User is unknown |
| `500.1 FAILURE` | Broken user/customer link |
| `600.1` | Originator not found for customer ID |
| `600.4` | Phone not specified |
| `600.9` | Customer cannot send via web service |
| `601.1` | Originator exceeds max length, up to 11 chars |
| `601.2` | Originator has invalid characters |
| `603.1` | Server busy |
| `603.3` | Cannot access this interface |
| `605.6` | Request parameter format incorrect |
| `605.7` | Required parameter missing |
| `606.5` | SMS/MMS feature not activated |
| `606.8` | Recipient number exceeds 20-digit limit |
| `2108` | Originator pending / not approved |
| `FAILURE: All recipient numbers... Rejected or Blacklisted` | All recipients rejected or blacklisted |

Plugin should log raw response bodies because many failures are text/XML messages rather than clean JSON.

---

## 16. WordPress/WooCommerce Plugin Implementation Notes

### Settings to store

Create admin settings for:

```text
customer_id
username
password
originator
default_message_type
use_international_format
enable_delivery_report
```

Optional:

```text
status_check_enabled
status_check_interval
log_retention_days
```

### Send function behavior

1. Normalize phone number.
2. Detect/choose message type:
   - default `Latin`
   - Arabic templates use `ArabicWithArabicNumbers` or `ArabicWithLatinNumbers`
3. Build URL with `add_query_arg()` or equivalent.
4. Use `wp_remote_get()`.
5. Parse XML response.
6. Store:
   - request timestamp
   - recipient
   - message body/template ID
   - HTTP status
   - raw response
   - `Result`
   - `TransactionID`
   - rejected numbers
7. Add WooCommerce order note only if useful.

### Security

- Do not expose password in frontend JS.
- Mask password in admin UI.
- Avoid logging full request URL if it includes password, or redact `userPassword`.
- Since API uses GET with credentials in query params, logs/proxies may capture credentials. Prefer SOAP POST if credential exposure is a concern, but HTTP GET is simpler and documented.

### Encoding

- Use `rawurlencode()` for query parameter values.
- Arabic SMS text must be UTF-8.
- Avoid manual string concatenation for query URLs.

---

## 17. Minimal PHP Example for HTTP_SendSms

```php
function ooredoo_bms_send_sms($customer_id, $username, $password, $originator, $recipient, $message) {
    $base_url = 'https://messaging.ooredoo.qa/bms/soap/Messenger.asmx/HTTP_SendSms';

    $args = [
        'customerID'     => $customer_id,
        'userName'       => $username,
        'userPassword'   => $password,
        'originator'     => $originator,
        'smsText'        => $message,
        'recipientPhone' => $recipient,
        'messageType'    => 'Latin',
        'defDate'        => '',
        'blink'          => 'false',
        'flash'          => 'false',
        'Private'        => 'false',
    ];

    $url = add_query_arg(array_map('rawurlencode', $args), $base_url);

    $response = wp_remote_get($url, [
        'timeout' => 30,
    ]);

    if (is_wp_error($response)) {
        return [
            'success' => false,
            'error'   => $response->get_error_message(),
        ];
    }

    $status_code = wp_remote_retrieve_response_code($response);
    $body = wp_remote_retrieve_body($response);

    return [
        'success'     => $status_code >= 200 && $status_code < 300 && stripos($body, '<Result>OK</Result>') !== false,
        'status_code' => $status_code,
        'body'        => $body,
    ];
}
```

Note: `add_query_arg(array_map('rawurlencode', $args), $base_url)` may double-encode in some cases depending on the WordPress version and usage. Test carefully. A safer implementation can use `http_build_query($args, '', '&', PHP_QUERY_RFC3986)`.

Safer URL build:

```php
$url = $base_url . '?' . http_build_query($args, '', '&', PHP_QUERY_RFC3986);
```

---

## 18. Recommended Test Plan

1. Test `HTTP_Authenticate` if credentials are available.
2. Send English SMS to one local test number.
3. Send Arabic SMS to one local test number.
4. Test invalid originator and confirm error handling.
5. Test invalid phone number and confirm error handling.
6. Test multiple recipients with 2 numbers.
7. Store `TransactionID` from response.
8. Call `HTTP_GetSmsStatus` with stored `TransactionID`.
9. Confirm whether `lang_id` for Arabic XML should be `8` or `1` in the live system.
10. Confirm whether local numbers without `974` work, but keep international format by default.

---

## 19. Open Questions to Confirm with Ooredoo

Ask Ooredoo/support to confirm:

1. Is `HTTP_SendSms` still supported in production in 2025/2026?
2. Should integrations use SOAP POST or HTTP GET aliases?
3. Is there any IP whitelisting required?
4. Are credentials the same as Web Message Manager login credentials?
5. Are sender IDs/originators pre-approved per customer?
6. What is the correct Arabic `lang_id` for `SendSmsXml`: `8` or `1`?
7. Is the documented 20-recipient limit still current?
8. Is there a rate limit / throughput limit?
9. Are delivery reports polled only via `GetSmsStatus`, or do they support callback/webhook?
10. Are GET URLs with passwords accepted over HTTPS only?

---

## 20. Bottom Line

For a WooCommerce SMS notification plugin, start with:

```text
HTTP_SendSms
```

Then add:

```text
HTTP_GetSmsStatus
```

---

## 21. Additional Ooredoo Notes From API Handoff

The Ooredoo handoff also included these operational notes.

### SOAP/XML API

Ooredoo recommends the SOAP/XML web service API for production use because it
supports source IP whitelisting.

The API uses internet connectivity, but Ooredoo requires the customer's source
IP addresses to be whitelisted to reduce fraudulent SMS risk.

BeeWaggle implication:

- Production BeeWaggle deployments need stable outbound IP addresses.
- Those outbound IPs must be shared with Ooredoo for whitelisting.
- The Ooredoo adapter should prefer the SOAP/XML path if the customer wants IP
  whitelist protection.

### REST API

Ooredoo also provides a REST API interface:

```text
https://messaging.ooredoo.qa/bms/api/index.html
```

JSON/OpenAPI-style format can be imported from:

```text
https://messaging.ooredoo.qa/bms/api/../api/v1_sms/api.json
```

Ooredoo notes that the REST API does not support IP whitelisting. If REST is
used, credentials must be kept especially secure because the API is reachable
over the internet without source IP restriction.

BeeWaggle implication:

- REST may be easier to implement than SOAP.
- SOAP remains the recommended production path when fraud prevention and IP
  whitelisting are required.
- If REST is supported, credentials must be encrypted in BeeWaggle channel
  connections and never exposed to plugins/apps.

### REST Send Message Endpoints

HTTP POST:

```text
/bms/api/sms
/bms/api/v1/sms
```

### REST Status Endpoints

HTTP GET:

```text
/bms/api/sms/{id}
/bms/api/v1/sms/{id}
/bms/api/sms/{id}/detailed
/bms/api/v1/sms/{id}/detailed
```

`{id}` is the account log GUID ID.

### REST Authentication

REST uses Basic Auth. The authorization header must be sent with every request.

Username format is one of:

```text
CustomerId UserName
CustomerId~UserName
```

The password is the Ooredoo/BMS user password.

Example conceptual header:

```text
Authorization: Basic base64("CustomerId~UserName:password")
```

Confirm the exact accepted username separator during integration testing.

## 22. Updated Adapter Direction

BeeWaggle should implement Ooredoo as a backend SMS provider adapter, not in the
WordPress plugin.

Recommended adapter modes:

```txt
ooredoo_soap
ooredoo_rest
```

Default recommendation:

```txt
Use SOAP/XML when IP whitelisting is available.
Use REST only if the merchant/customer explicitly accepts the no-whitelist tradeoff.
```

only if delivery tracking is required.

Use `SendSmsXml` only if bulk personalized messages or XML payload compatibility is needed.
