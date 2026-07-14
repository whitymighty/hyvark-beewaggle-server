import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1747050000000 implements MigrationInterface {
  name = 'InitialSchema1747050000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE source_type_enum AS ENUM ('commerce');
      CREATE TYPE source_provider_enum AS ENUM ('woocommerce', 'shopify');
      CREATE TYPE source_status_enum AS ENUM ('active', 'inactive', 'disconnected', 'deletion_requested', 'deleted');
      CREATE TYPE billing_provider_enum AS ENUM ('lemon_squeezy', 'paddle', 'shopify', 'manual');
      CREATE TYPE subscription_status_enum AS ENUM ('trialing', 'active', 'past_due', 'cancelled', 'expired', 'paused', 'manual_grant');
      CREATE TYPE license_status_enum AS ENUM ('active', 'inactive', 'revoked', 'expired');
      CREATE TYPE event_purpose_enum AS ENUM ('transactional', 'marketing', 'operational');
      CREATE TYPE rule_status_enum AS ENUM ('enabled', 'disabled', 'archived');
      CREATE TYPE channel_type_enum AS ENUM ('email', 'firebase_push', 'sms', 'webhook');
      CREATE TYPE channel_provider_enum AS ENUM ('merchant_email', 'firebase_fcm', 'ooredoo_rest', 'webhook');
      CREATE TYPE delivery_status_enum AS ENUM ('created', 'queued', 'processing', 'sent', 'failed', 'cancelled', 'expired');
      CREATE TYPE delivery_attempt_status_enum AS ENUM ('pending', 'succeeded', 'failed');
    `);

    await queryRunner.query(`
      CREATE TABLE tenants (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name varchar(160) NOT NULL,
        "primaryEmail" varchar(160),
        metadata jsonb NOT NULL DEFAULT '{}',
        "deletionRequestedAt" timestamptz,
        "scheduledDeletionAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz
      );

      CREATE TABLE plans (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        key varchar(80) NOT NULL UNIQUE,
        name varchar(140) NOT NULL,
        description text,
        limits jsonb NOT NULL DEFAULT '{}',
        "billingInterval" varchar(40),
        visible boolean NOT NULL DEFAULT true,
        metadata jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE features (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        key varchar(120) NOT NULL UNIQUE,
        name varchar(160) NOT NULL,
        description text,
        category varchar(80) NOT NULL,
        active boolean NOT NULL DEFAULT true,
        metadata jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE plan_features (
        plan_id uuid NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
        feature_id uuid NOT NULL REFERENCES features(id) ON DELETE CASCADE,
        PRIMARY KEY (plan_id, feature_id)
      );

      CREATE TABLE sources (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        type source_type_enum NOT NULL,
        provider source_provider_enum NOT NULL,
        name varchar(180) NOT NULL,
        "externalRef" varchar(255) NOT NULL,
        status source_status_enum NOT NULL DEFAULT 'active',
        domain varchar(255),
        "defaultCurrency" varchar(12),
        timezone varchar(80),
        locale varchar(80),
        capabilities jsonb NOT NULL DEFAULT '{}',
        metadata jsonb NOT NULL DEFAULT '{}',
        "lastSeenAt" timestamptz,
        "disconnectedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE (tenant_id, provider, "externalRef")
      );

      CREATE TABLE subscriptions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        plan_id uuid NOT NULL REFERENCES plans(id),
        "billingProvider" billing_provider_enum NOT NULL,
        "externalCustomerId" varchar(255),
        "externalSubscriptionId" varchar(255),
        status subscription_status_enum NOT NULL DEFAULT 'trialing',
        "currentPeriodStart" timestamptz,
        "currentPeriodEnd" timestamptz,
        "trialEndsAt" timestamptz,
        "cancelledAt" timestamptz,
        metadata jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE ("billingProvider", "externalSubscriptionId")
      );

      CREATE TABLE licenses (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        subscription_id uuid REFERENCES subscriptions(id) ON DELETE SET NULL,
        "licenseKeyHash" varchar(255) NOT NULL UNIQUE,
        status license_status_enum NOT NULL DEFAULT 'active',
        "activationLimit" int NOT NULL DEFAULT 1,
        "activationCount" int NOT NULL DEFAULT 0,
        "expiresAt" timestamptz,
        "revokedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE license_activations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        license_id uuid NOT NULL REFERENCES licenses(id) ON DELETE CASCADE,
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid REFERENCES sources(id) ON DELETE SET NULL,
        "siteUrl" varchar(255) NOT NULL,
        "siteHash" varchar(255) NOT NULL,
        "lastSeenAt" timestamptz,
        "deactivatedAt" timestamptz,
        "activatedAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE (license_id, "siteHash")
      );

      CREATE TABLE entitlements (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        key varchar(120) NOT NULL,
        value jsonb NOT NULL,
        "expiresAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE (tenant_id, key)
      );

      CREATE TABLE source_tokens (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
        "tokenHash" varchar(255) NOT NULL UNIQUE,
        name varchar(160) NOT NULL,
        active boolean NOT NULL DEFAULT true,
        "lastUsedAt" timestamptz,
        "expiresAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE contacts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
        "externalId" varchar(255) NOT NULL,
        email varchar(255),
        phone varchar(80),
        metadata jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        "deletedAt" timestamptz,
        UNIQUE (tenant_id, source_id, "externalId")
      );

      CREATE TABLE device_tokens (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
        contact_id uuid REFERENCES contacts(id) ON DELETE SET NULL,
        "externalContactId" varchar(255) NOT NULL,
        provider channel_provider_enum NOT NULL,
        "tokenHash" varchar(255) NOT NULL,
        "tokenEncrypted" text NOT NULL,
        platform varchar(40) NOT NULL,
        "appIdentifier" varchar(180),
        locale varchar(80),
        timezone varchar(80),
        enabled boolean NOT NULL DEFAULT true,
        metadata jsonb NOT NULL DEFAULT '{}',
        "lastSeenAt" timestamptz,
        "revokedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE (tenant_id, "tokenHash")
      );

      CREATE TABLE event_types (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        key varchar(180) NOT NULL UNIQUE,
        category varchar(120) NOT NULL,
        "defaultPurpose" event_purpose_enum NOT NULL,
        "schemaVersion" varchar(120) NOT NULL,
        schema jsonb NOT NULL DEFAULT '{}',
        active boolean NOT NULL DEFAULT true,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE normalized_events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
        "schemaVersion" varchar(120) NOT NULL,
        "idempotencyKey" varchar(255) NOT NULL,
        "eventType" varchar(180) NOT NULL,
        purpose event_purpose_enum,
        "subjectType" varchar(255),
        "subjectExternalId" varchar(255),
        recipient jsonb NOT NULL DEFAULT '{}',
        eligibility jsonb NOT NULL DEFAULT '[]',
        data jsonb NOT NULL DEFAULT '{}',
        metadata jsonb NOT NULL DEFAULT '{}',
        "occurredAt" timestamptz NOT NULL,
        "receivedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE (source_id, "idempotencyKey")
      );
    `);

    await queryRunner.query(`
      CREATE TABLE rules (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid REFERENCES sources(id) ON DELETE CASCADE,
        name varchar(160) NOT NULL,
        "eventType" varchar(180) NOT NULL,
        purpose event_purpose_enum NOT NULL,
        status rule_status_enum NOT NULL DEFAULT 'disabled',
        conditions jsonb NOT NULL DEFAULT '[]',
        actions jsonb NOT NULL DEFAULT '[]',
        "delaySeconds" int NOT NULL DEFAULT 0,
        priority int NOT NULL DEFAULT 0,
        "presetKey" varchar(120),
        metadata jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE templates (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        rule_id uuid REFERENCES rules(id) ON DELETE SET NULL,
        key varchar(120) NOT NULL,
        name varchar(160) NOT NULL,
        "channelType" channel_type_enum NOT NULL,
        purpose event_purpose_enum NOT NULL,
        locale varchar(40) NOT NULL DEFAULT 'default',
        subject varchar(255),
        "htmlBody" text,
        "textBody" text,
        title varchar(255),
        body text,
        payload jsonb NOT NULL DEFAULT '{}',
        metadata jsonb NOT NULL DEFAULT '{}',
        active boolean NOT NULL DEFAULT true,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE (tenant_id, key, "channelType", locale)
      );

      CREATE TABLE channel_connections (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid REFERENCES sources(id) ON DELETE CASCADE,
        type channel_type_enum NOT NULL,
        provider channel_provider_enum NOT NULL,
        name varchar(160) NOT NULL,
        enabled boolean NOT NULL DEFAULT true,
        "encryptedCredentials" text,
        settings jsonb NOT NULL DEFAULT '{}',
        metadata jsonb NOT NULL DEFAULT '{}',
        "lastVerifiedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE deliveries (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
        event_id uuid NOT NULL REFERENCES normalized_events(id) ON DELETE CASCADE,
        rule_id uuid NOT NULL REFERENCES rules(id) ON DELETE CASCADE,
        template_id uuid REFERENCES templates(id) ON DELETE SET NULL,
        channel_connection_id uuid REFERENCES channel_connections(id) ON DELETE SET NULL,
        "channelType" channel_type_enum NOT NULL,
        purpose event_purpose_enum NOT NULL,
        status delivery_status_enum NOT NULL DEFAULT 'created',
        recipient jsonb NOT NULL DEFAULT '{}',
        "renderedContent" jsonb NOT NULL DEFAULT '{}',
        metadata jsonb NOT NULL DEFAULT '{}',
        "scheduledAt" timestamptz,
        "sentAt" timestamptz,
        "failedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE delivery_attempts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        delivery_id uuid NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
        "attemptNumber" int NOT NULL,
        status delivery_attempt_status_enum NOT NULL DEFAULT 'pending',
        "providerMessageId" varchar(255),
        "errorCode" varchar(120),
        "errorMessage" text,
        "requestSnapshot" jsonb NOT NULL DEFAULT '{}',
        "responseSnapshot" jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE billing_events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid REFERENCES tenants(id) ON DELETE SET NULL,
        provider billing_provider_enum NOT NULL,
        "externalEventId" varchar(255) NOT NULL,
        "eventType" varchar(160) NOT NULL,
        payload jsonb NOT NULL DEFAULT '{}',
        "processedAt" timestamptz,
        "processingError" text,
        "receivedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE (provider, "externalEventId")
      );

      CREATE TABLE usage_meters (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        key varchar(120) NOT NULL,
        value bigint NOT NULL DEFAULT 0,
        "periodStart" timestamptz NOT NULL,
        "periodEnd" timestamptz NOT NULL,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        UNIQUE (tenant_id, key, "periodStart", "periodEnd")
      );

      CREATE TABLE analytics_rollups (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        bucket varchar(40) NOT NULL,
        "bucketStart" timestamptz NOT NULL,
        "metricKey" varchar(120) NOT NULL,
        "dimensionKey" varchar(120),
        "dimensionValue" varchar(255),
        value bigint NOT NULL DEFAULT 0,
        metadata jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE audit_logs (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid REFERENCES tenants(id) ON DELETE SET NULL,
        action varchar(160) NOT NULL,
        "actorType" varchar(80),
        "actorId" varchar(255),
        "entityType" varchar(80),
        "entityId" varchar(255),
        metadata jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now()
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_rules_tenant_source_event ON rules (tenant_id, source_id, "eventType");
      CREATE INDEX idx_channel_connections_tenant_source_type_provider ON channel_connections (tenant_id, source_id, type, provider);
      CREATE INDEX idx_deliveries_tenant_status ON deliveries (tenant_id, status);
      CREATE INDEX idx_deliveries_tenant_channel ON deliveries (tenant_id, "channelType");
      CREATE INDEX idx_analytics_rollups_lookup ON analytics_rollups (tenant_id, bucket, "bucketStart", "dimensionKey", "dimensionValue");
      CREATE INDEX idx_audit_logs_tenant_action ON audit_logs (tenant_id, action);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE audit_logs;
      DROP TABLE analytics_rollups;
      DROP TABLE usage_meters;
      DROP TABLE billing_events;
      DROP TABLE delivery_attempts;
      DROP TABLE deliveries;
      DROP TABLE channel_connections;
      DROP TABLE templates;
      DROP TABLE rules;
      DROP TABLE normalized_events;
      DROP TABLE event_types;
      DROP TABLE device_tokens;
      DROP TABLE contacts;
      DROP TABLE source_tokens;
      DROP TABLE entitlements;
      DROP TABLE license_activations;
      DROP TABLE licenses;
      DROP TABLE subscriptions;
      DROP TABLE sources;
      DROP TABLE plan_features;
      DROP TABLE features;
      DROP TABLE plans;
      DROP TABLE tenants;

      DROP TYPE delivery_attempt_status_enum;
      DROP TYPE delivery_status_enum;
      DROP TYPE channel_provider_enum;
      DROP TYPE channel_type_enum;
      DROP TYPE rule_status_enum;
      DROP TYPE event_purpose_enum;
      DROP TYPE license_status_enum;
      DROP TYPE subscription_status_enum;
      DROP TYPE billing_provider_enum;
      DROP TYPE source_status_enum;
      DROP TYPE source_provider_enum;
      DROP TYPE source_type_enum;
    `);
  }
}
