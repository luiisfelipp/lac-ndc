import {IsOptional,IsString,IsUUID,Length,MaxLength} from 'class-validator';
import {PageQuery} from '../posts/posts.dto';
export class UsersQuery extends PageQuery {
 @IsOptional() @IsString() @MaxLength(200) q?:string;
 @IsOptional() @IsString() @MaxLength(100) country?:string;
 @IsOptional() @IsUUID() ndcId?:string;
 @IsOptional() @IsString() @Length(1,60) expertise?:string;
}
