import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class AdminTokenGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expected = this.config.get<string>('app.adminApiToken');

    if (!expected) {
      throw new UnauthorizedException('Admin API token is not configured');
    }

    const request = context.switchToHttp().getRequest<Request>();
    const authorization = request.headers.authorization;
    const token = authorization?.replace(/^Bearer\s+/i, '').trim();

    if (token !== expected) {
      throw new UnauthorizedException('Invalid admin token');
    }

    return true;
  }
}
