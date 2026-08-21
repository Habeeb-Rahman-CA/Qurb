import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

export interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, string>;
}

@Injectable()
export class NotificationsService implements OnModuleInit {
  private readonly logger = new Logger(NotificationsService.name);
  private enabled = false;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    if (getApps().length > 0) {
      this.enabled = true;
      return;
    }

    const projectId = this.config.get<string>('FIREBASE_PROJECT_ID');
    const clientEmail = this.config.get<string>('FIREBASE_CLIENT_EMAIL');
    const privateKey = this.config
      .get<string>('FIREBASE_PRIVATE_KEY')
      ?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      this.logger.warn(
        'Firebase Admin credentials missing — push notifications disabled.',
      );
      return;
    }

    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
    this.enabled = true;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  async send(fcmToken: string, msg: PushMessage): Promise<string | null> {
    if (!this.enabled) return null;

    return getMessaging().send({
      token: fcmToken,
      notification: { title: msg.title, body: msg.body },
      data: msg.data,
    });
  }

  sendPrayerReminder(
    fcmToken: string,
    prayer: string,
    scheduledFor: Date,
  ): Promise<string | null> {
    return this.send(fcmToken, {
      title: `${prayer} time`,
      body: `It's time for ${prayer} prayer.`,
      data: {
        prayer,
        scheduledFor: scheduledFor.toISOString(),
      },
    });
  }
}
