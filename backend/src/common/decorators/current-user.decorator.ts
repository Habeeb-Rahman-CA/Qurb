import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import { Request } from 'express';
import type { User } from '../../../generated/prisma/client';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): User => {
    const req = ctx.switchToHttp().getRequest<Request & { user: User }>();
    return req.user;
  },
);
