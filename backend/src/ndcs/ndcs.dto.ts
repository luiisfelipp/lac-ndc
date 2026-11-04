import { Transform } from 'class-transformer';
import { IsOptional, IsString, IsUrl, IsUUID, Length } from 'class-validator';
const trim = ({value}: {value: unknown}) => typeof value === 'string' ? value.trim() : value;
export class NdcDto {
 @Transform(trim) @IsString() @Length(2,180) name!: string;
 @Transform(trim) @IsString() @Length(2,100) country!: string;
 @Transform(trim) @IsString() @Length(2,180) institution!: string;
 @Transform(trim) @IsString() @Length(1,3000) description!: string;
 @IsOptional() @IsUrl({protocols:['https','http'], require_protocol:true}) @Length(1,2048) website?: string | null;
}
export class MembershipDto { @IsOptional() @IsUUID() ndcId?: string | null; }
