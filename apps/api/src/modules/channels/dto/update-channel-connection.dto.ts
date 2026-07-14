import { PartialType } from '@nestjs/mapped-types';

import { CreateChannelConnectionDto } from './create-channel-connection.dto';

export class UpdateChannelConnectionDto extends PartialType(
  CreateChannelConnectionDto,
) {}
