import {Transform,Type} from 'class-transformer';
import {ArrayMaxSize,ArrayUnique,IsArray,IsDefined,IsEnum,IsIn,IsInt,IsOptional,IsString,Length,Matches,Max,Min,ValidateIf,ValidateNested} from 'class-validator';
import {RegionalContributionKind} from '@prisma/client';
export const themes=['NETWORKING','TRAINING','RESEARCH','PROJECTS','OPERATIONS','FOUNDATIONS','EXCHANGE','NEWS','PRACTICES','RESOURCES','CAREERS','MENTORING','SPANISH','GENERAL'];
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim():value;
export class RegionalChangesDto {
 @ValidateIf(o=>o.description!==undefined) @Transform(trim) @IsString() @Length(10,4000) description?:string;
 @IsOptional() @Transform(trim) @IsString() @Length(2,500) ndcInstitution?:string|null;
}
export class RegionalContributionDto {
 @IsOptional() @Matches(/^[A-Z]{2}$/) profileCode?:string;
 @IsEnum(RegionalContributionKind) kind!:RegionalContributionKind;
 @IsIn(themes) theme!:string;
 @Transform(trim) @IsString() @Length(10,4000) content!:string;
 @ValidateIf(o=>o.kind==='CORRECTION'||o.changes!==undefined) @IsDefined() @ValidateNested() @Type(()=>RegionalChangesDto) changes?:RegionalChangesDto;
}
export class RegionalReviewDto {
 @IsIn(['APPROVED','REJECTED']) status!:'APPROVED'|'REJECTED';
 @Transform(trim) @IsString() @Length(10,3000) feedback!:string;
}
export class RegionalValidationDto {
 @IsInt() @Min(1) expectedRevision!:number;
 @Transform(trim) @IsString() @Length(10,3000) note!:string;
}
export class RegionalQuery {
 @IsOptional() @IsIn(['PENDING','APPROVED','REJECTED','MINE']) status?:string;
 @IsOptional() @Matches(/^[A-Z]{2}$/) profileCode?:string;
 @IsOptional() @IsIn(themes) theme?:string;
 @IsOptional() @Type(()=>Number) @IsInt() @Min(1) @Max(10000) page:number=1;
}
export class FacilityEditDto {
 @Transform(({value})=>typeof value==='string'?value.trim().toUpperCase():value) @IsString() @Matches(/^[A-Z0-9-]{2,20}$/) code!:string;
 @Transform(trim) @IsString() @Length(2,250) location!:string;
 @IsArray() @ArrayMaxSize(20) @ArrayUnique() @IsString({each:true}) @Length(2,500,{each:true}) hostingInstitutions!:string[];
}
export class RegionalProfileEditDto extends RegionalChangesDto {
 @IsInt() @Min(1) expectedRevision!:number;
 @Transform(trim) @IsString() @Length(10,3000) reason!:string;
 @Transform(trim) @IsString() @Length(10,2000) sourceNote!:string;
 @ValidateIf(o=>o.institutions!==undefined) @IsArray() @ArrayMaxSize(100) @ArrayUnique() @IsString({each:true}) @Length(2,500,{each:true}) institutions?:string[];
 @ValidateIf(o=>o.facilities!==undefined) @IsArray() @ArrayMaxSize(150) @ValidateNested({each:true}) @Type(()=>FacilityEditDto) facilities?:FacilityEditDto[];
}