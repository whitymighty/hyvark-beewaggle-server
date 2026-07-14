import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Job } from 'bullmq';
import { Repository } from 'typeorm';

import { ChannelProvider } from '../../../common/enums/channel.enum';
import {
  DeliveryAttemptStatus,
  DeliveryStatus,
} from '../../../common/enums/delivery.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { DeliveryAttempt } from '../entities/delivery-attempt.entity';
import { Delivery } from '../entities/delivery.entity';
import { OoredooRestSmsService } from '../ooredoo-rest-sms.service';

@Injectable()
@Processor('sms')
export class SmsDeliveryProcessor extends WorkerHost {
  constructor(
    private readonly ooredooRestSms: OoredooRestSmsService,
    @InjectRepository(Delivery)
    private readonly deliveries: Repository<Delivery>,
    @InjectRepository(DeliveryAttempt)
    private readonly attempts: Repository<DeliveryAttempt>,
  ) {
    super();
  }

  async process(job: Job<{ deliveryId: string }>) {
    const delivery = await this.deliveries.findOne({
      where: { id: job.data.deliveryId },
      relations: { channelConnection: true },
    });

    if (!delivery) {
      return;
    }

    delivery.status = DeliveryStatus.Processing;
    await this.deliveries.save(delivery);

    const attemptNumber = await this.attempts.count({
      where: { deliveryId: delivery.id },
    });

    try {
      const result = await this.send(delivery);

      await this.attempts.save(
        this.attempts.create({
          deliveryId: delivery.id,
          attemptNumber: attemptNumber + 1,
          status: result.ok
            ? DeliveryAttemptStatus.Succeeded
            : DeliveryAttemptStatus.Failed,
          providerMessageId: result.providerMessageId,
          requestSnapshot: {
            to: this.recipientPhone(delivery),
            bodyLength: this.messageBody(delivery).length,
          },
          responseSnapshot: {
            status: result.status,
            statusText: result.statusText,
            providerMessageId: result.providerMessageId,
            response: result.rawResponse,
          },
        }),
      );

      delivery.status = result.ok ? DeliveryStatus.Sent : DeliveryStatus.Failed;
      delivery.sentAt = result.ok ? new Date() : null;
      delivery.failedAt = result.ok ? null : new Date();
      delivery.metadata = {
        ...delivery.metadata,
        smsResult: {
          providerMessageId: result.providerMessageId,
          status: result.status,
          statusText: result.statusText,
        },
      };

      return this.deliveries.save(delivery);
    } catch (error) {
      await this.attempts.save(
        this.attempts.create({
          deliveryId: delivery.id,
          attemptNumber: attemptNumber + 1,
          status: DeliveryAttemptStatus.Failed,
          requestSnapshot: {
            to: this.recipientPhone(delivery),
            bodyLength: this.messageBody(delivery).length,
          },
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        }),
      );

      delivery.status = DeliveryStatus.Failed;
      delivery.failedAt = new Date();
      return this.deliveries.save(delivery);
    }
  }

  private send(delivery: Delivery) {
    if (delivery.channelConnection?.provider !== ChannelProvider.OoredooRest) {
      throw new Error('SMS provider is not supported');
    }

    return this.ooredooRestSms.send(delivery.channelConnection, {
      to: this.recipientPhone(delivery),
      body: this.messageBody(delivery),
      metadata: delivery.metadata as JsonObject,
    });
  }

  private recipientPhone(delivery: Delivery) {
    const phone = delivery.recipient.phone ?? delivery.recipient.to;

    if (typeof phone !== 'string' || !phone) {
      throw new Error('SMS recipient phone is not configured');
    }

    return phone;
  }

  private messageBody(delivery: Delivery) {
    const body = delivery.renderedContent.body ?? delivery.renderedContent.textBody;

    if (typeof body !== 'string' || !body) {
      throw new Error('SMS body is not configured');
    }

    return body;
  }
}
