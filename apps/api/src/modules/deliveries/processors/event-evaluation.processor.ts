import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

import { DeliveriesService } from '../deliveries.service';

@Processor('events')
export class EventEvaluationProcessor extends WorkerHost {
  constructor(private readonly deliveriesService: DeliveriesService) {
    super();
  }

  async process(job: Job<{ eventId: string }>) {
    return this.deliveriesService.evaluateEvent(job.data.eventId);
  }
}
