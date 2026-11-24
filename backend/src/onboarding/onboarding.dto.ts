import {Type,Transform} from 'class-transformer';
import {ArrayMaxSize,ArrayMinSize,IsArray,IsEnum,IsInt,IsOptional,IsString,IsUrl,IsUUID,Length,Matches,Max,Min,ValidateNested} from 'class-validator';
import {TechnicalRole} from '@prisma/client';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim():value;
export class StepDto {
 @Transform(trim) @IsString() @Length(3,180) title!:string;
 @Transform(trim) @IsString() @Length(10,3000) objective!:string;
 @Transform(trim) @IsString() @Length(10,3000) evidencePrompt!:string;
 @IsUrl({protocols:['https'],require_protocol:true}) @Length(1,2048) resourceUrl!:string;
 @Transform(trim) @IsString() @Length(3,500) accessNote!:string;
 @IsOptional() @IsInt() @Min(1) @Max(730) reviewDays?:number|null;
}
export class PathDto {
 @IsString() @Matches(/^[a-z0-9-]{3,120}$/) slug!:string;
 @Transform(trim) @IsString() @Length(3,180) title!:string;
 @Transform(trim) @IsString() @Length(10,3000) description!:string;
 @IsEnum(TechnicalRole) technicalRole!:TechnicalRole;
 @IsArray() @ArrayMinSize(1) @ArrayMaxSize(30) @ValidateNested({each:true}) @Type(()=>StepDto) steps!:StepDto[];
}
export class EnrollmentDto { @IsUUID() pathId!:string; @IsOptional() @IsUUID() userId?:string; }
export class EvidenceDto { @IsUUID() stepId!:string; @Transform(trim) @IsString() @Length(10,6000) evidence!:string; }
export class ReviewDto {
 @IsEnum({APPROVED:'APPROVED',REJECTED:'REJECTED'}) status!:'APPROVED'|'REJECTED';
 @Transform(trim) @IsString() @Length(10,3000) feedback!:string;
}
