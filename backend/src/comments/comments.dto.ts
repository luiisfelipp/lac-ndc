import {Transform} from 'class-transformer';
import {IsOptional,IsString,IsUUID,Length} from 'class-validator';
export class CommentDto {
 @Transform(({value})=>typeof value==='string'?value.trim():value) @IsString() @Length(1,10000) content!:string;
 @IsOptional() @IsUUID() parentId?:string|null;
}
