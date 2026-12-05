import { Transform } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, IsEmail, IsOptional, IsString, IsUrl, IsUUID, Length, MaxLength, Matches, ValidateIf } from 'class-validator';
import { isManagedPhotoUrl } from './photo.dto';
const trimmed = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
export class ProfileDto {
  @IsOptional() @IsUUID() ndcId?: string | null;
  @Transform(trimmed) @IsString() @Length(2, 120) fullName!: string;
  @Transform(trimmed) @IsString() @Length(2, 100) country!: string;
  @Transform(trimmed) @IsString() @MaxLength(120) position!: string;
  @Transform(trimmed) @IsString() @MaxLength(180) institution!: string;
  @IsOptional() @ValidateIf((_o,value)=>!isManagedPhotoUrl(value)) @IsUrl({ protocols: ['https'], require_protocol: true }) @MaxLength(2048) avatarUrl?: string | null;
  @Transform(trimmed) @IsString() @MaxLength(2000) biography!: string;
  @IsArray() @ArrayMaxSize(15) @ArrayUnique() @IsString({ each: true }) @Length(1, 60, { each: true }) expertise!: string[];
  @IsArray() @ArrayMaxSize(15) @ArrayUnique() @IsString({ each: true }) @Length(1, 60, { each: true }) technologies!: string[];
  @IsArray() @ArrayMaxSize(15) @ArrayUnique() @IsString({ each: true }) @Length(1, 60, { each: true }) interests!: string[];
}
export class RegisterDto extends ProfileDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Length(12, 128) @Matches(/\S/, { message: 'La contraseña debe contener caracteres no vacíos.' }) password!: string;
}
export class LoginDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Length(1, 128) password!: string;
}
