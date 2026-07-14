import { Injectable } from '@nestjs/common';
import { getApps, initializeApp, cert, App } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

import { EncryptionService } from '../../common/crypto/encryption.service';
import { ChannelConnection } from '../channels/entities/channel-connection.entity';

interface FirebaseServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

@Injectable()
export class FirebaseFcmService {
  constructor(private readonly encryption: EncryptionService) {}

  async sendMulticast(
    connection: ChannelConnection,
    tokens: string[],
    content: Record<string, unknown>,
  ) {
    if (!connection.encryptedCredentials) {
      throw new Error('Firebase credentials are not configured');
    }

    if (!tokens.length) {
      throw new Error('No active Firebase device tokens found');
    }

    const credentials = this.encryption.decryptJson<FirebaseServiceAccount>(
      connection.encryptedCredentials,
    );
    const app = this.getApp(connection.id, credentials);

    const response = await getMessaging(app).sendEachForMulticast({
      tokens,
      notification: {
        title: this.stringValue(content.title),
        body: this.stringValue(content.body),
        imageUrl: this.stringValue(content.imageUrl) || undefined,
      },
      data: this.dataPayload(content.payload),
    });

    return response;
  }

  private getApp(name: string, credentials: FirebaseServiceAccount): App {
    const existing = getApps().find((app) => app.name === name);

    if (existing) {
      return existing;
    }

    return initializeApp(
      {
        credential: cert({
          projectId: credentials.project_id,
          clientEmail: credentials.client_email,
          privateKey: credentials.private_key,
        }),
      },
      name,
    );
  }

  private stringValue(value: unknown): string {
    return typeof value === 'string' ? value : '';
  }

  private dataPayload(value: unknown): Record<string, string> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        typeof entry === 'string' ? entry : JSON.stringify(entry),
      ]),
    );
  }
}
