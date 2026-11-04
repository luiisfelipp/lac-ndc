import { Module } from '@nestjs/common';
import { NdcsController } from './ndcs.controller';
import { NdcsService } from './ndcs.service';
@Module({controllers:[NdcsController],providers:[NdcsService]}) export class NdcsModule {}
