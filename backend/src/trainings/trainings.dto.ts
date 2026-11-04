import {Transform} from 'class-transformer';
import {IsBoolean,IsDateString,IsEnum,IsIn,IsOptional,IsString,IsUrl,Length,MaxLength} from 'class-validator';
import {TrainingMode} from '@prisma/client';
import {PageQuery} from '../posts/posts.dto';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim():value;
export class TrainingDto{
 @Transform(trim) @IsString() @Length(3,200) title!:string;
 @Transform(trim) @IsString() @Length(1,10000) description!:string;
 @IsDateString({strict:true}) startsAt!:string;
 @IsBoolean() timeSpecified!:boolean;
 @IsEnum(TrainingMode) mode!:TrainingMode;
 @Transform(trim) @IsString() @Length(2,180) institution!:string;
 @IsOptional() @IsUrl({protocols:['http','https'],require_protocol:true}) @MaxLength(2048) registrationUrl?:string|null;
}
export class TrainingsQuery extends PageQuery{
 @IsOptional() @IsIn(['upcoming','past','all']) period:'upcoming'|'past'|'all'='upcoming';
 @IsOptional() @IsEnum(TrainingMode) mode?:TrainingMode;
 @IsOptional() @Transform(trim) @IsString() @MaxLength(200) q?:string;
}
