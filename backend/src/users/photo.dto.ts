import {IsString,Length,Matches} from 'class-validator';

export const managedPhotoUrl = /^\/api\/users\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/photo\?v=[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isManagedPhotoUrl = (value:unknown):boolean => typeof value==='string' && managedPhotoUrl.test(value);
export class PhotoUploadDto {
 @IsString() @Length(4,65536) @Matches(/^[A-Za-z0-9+/]+={0,2}$/)
 imageBase64!:string;
}
