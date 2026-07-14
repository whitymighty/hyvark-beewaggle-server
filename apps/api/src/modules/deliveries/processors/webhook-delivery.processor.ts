import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Job } from 'bullmq';
import { Repository } from 'typeorm';

import {
  DeliveryAttemptStatus,
  DeliveryStatus,
} from '../../../common/enums/delivery.enum';
import { DeliveryAttempt } from '../entities/delivery-attempt.entity';
import { Delivery } from '../entities/delivery.entity';

@Injectable()
@Processor('webhooks')
export class WebhookDeliveryProcessor extends WorkerHost {
  constructor(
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
      const url = delivery.channelConnection?.settings.url;

      if (typeof url !== 'string' || !url) {
        throw new Error('Webhook URL is not configured');
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-beewaggle-delivery-id': delivery.id,
        },
        body: JSON.stringify(delivery.renderedContent.payload ?? {}),
      });

      await this.attempts.save(
        this.attempts.create({
          deliveryId: delivery.id,
          attemptNumber: attemptNumber + 1,
          status: response.ok
            ? DeliveryAttemptStatus.Succeeded
            : DeliveryAttemptStatus.Failed,
          responseSnapshot: {
            status: response.status,
            statusText: response.statusText,
          },
        }),
      );

      delivery.status = response.ok ? DeliveryStatus.Sent : DeliveryStatus.Failed;
      delivery.sentAt = response.ok ? new Date() : null;
      delivery.failedAt = response.ok ? null : new Date();
      return this.deliveries.save(delivery);
    } catch (error) {
      await this.attempts.save(
        this.attempts.create({
          deliveryId: delivery.id,
          attemptNumber: attemptNumber + 1,
          status: DeliveryAttemptStatus.Failed,
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
        }),
      );

      delivery.status = DeliveryStatus.Failed;
      delivery.failedAt = new Date();
      return this.deliveries.save(delivery);
    }
  }
}
