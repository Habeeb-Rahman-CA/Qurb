import { Logger, Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  App,
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app';

export const FIREBASE_APP = 'FIREBASE_APP';

export const firebaseAppProvider: Provider = {
  provide: FIREBASE_APP,
  inject: [ConfigService],
  useFactory: (config: ConfigService): App | null => {
    const logger = new Logger('FirebaseAdmin');
    if (getApps().length > 0) return getApps()[0];

    const projectId = config.get<string>('FIREBASE_PROJECT_ID');
    const clientEmail = config.get<string>('FIREBASE_CLIENT_EMAIL');
    const privateKey = config
      .get<string>('FIREBASE_PRIVATE_KEY')
      ?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      logger.warn(
        'Firebase Admin credentials missing — auth guard will reject all requests.',
      );
      return null;
    }

    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  },
};
