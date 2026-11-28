import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { DbModule } from './db/db';
import { AuthModule } from './auth/auth';
import { ChartController, ChartService } from './chart';
import { GemsController, GemsService } from './gems';
import { ShopController, ShopService } from './shop';
import { CoursesController } from './courses';
import { ConsultController } from './consult';
import { ContentController } from './content';
import { AdminController } from './admin';

@Module({
  imports: [DbModule, AuthModule, ThrottlerModule.forRoot([{ ttl: 60_000, limit: 240 }])],
  controllers: [ChartController, GemsController, ShopController, CoursesController, ConsultController, ContentController, AdminController],
  providers: [ChartService, GemsService, ShopService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
