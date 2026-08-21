import { Global, Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { FirebaseAuthGuard } from './firebase-auth.guard';
import { firebaseAppProvider } from './firebase-admin.provider';

@Global()
@Module({
  imports: [UsersModule],
  providers: [firebaseAppProvider, FirebaseAuthGuard],
  exports: [firebaseAppProvider, FirebaseAuthGuard],
})
export class AuthModule {}
