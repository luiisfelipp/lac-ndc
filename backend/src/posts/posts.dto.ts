import {Transform,Type} from 'class-transformer';
import {ArrayMaxSize,ArrayUnique,IsArray,IsEnum,IsIn,IsInt,IsOptional,IsString,IsUUID,Length,Max,Min,MaxLength} from 'class-validator';
import {Category} from '@prisma/client';
const trim=({value}:{value:unknown})=>typeof value==='string'?value.trim():value;
export class PostDto {
 @Transform(trim) @IsString() @Length(3,200) title!:string;
 @Transform(trim) @IsString() @Length(1,20000) content!:string;
 @IsEnum(Category) category!:Category;
 @Transform(({value})=>Array.isArray(value)?[...new Set(value.map(v=>typeof v==='string'?v.trim().toLowerCase():v))]:value)
 @IsArray() @ArrayMaxSize(10) @ArrayUnique() @IsString({each:true}) @Length(1,40,{each:true}) tags!:string[];
}
export class PageQuery {
 @IsOptional() @Type(()=>Number) @IsInt() @Min(1) @Max(10000) page:number=1;
 @IsOptional() @Type(()=>Number) @IsInt() @Min(1) @Max(50) limit:number=12;
}
export class PostsQuery extends PageQuery {
 @IsOptional() @Transform(trim) @IsString() @MaxLength(200) q?:string;
 @IsOptional() @IsEnum(Category) category?:Category;
 @IsOptional() @Transform(({value})=>typeof value==='string'?value.trim().toLowerCase():value) @IsString() @MaxLength(40) tag?:string;
 @IsOptional() @IsIn(['recent','popular']) sort:'recent'|'popular'='recent';
}
export class AcceptedDto { @IsOptional() @IsUUID() commentId?:string|null; }
