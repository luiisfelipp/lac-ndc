import {BadRequestException,Injectable,NotFoundException} from '@nestjs/common';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {PrismaService} from '../prisma/prisma.service';

sharp.cache(false);
sharp.concurrency(1);
const INPUT_LIMIT=48*1024;
export const PHOTO_LIMIT=64*1024;
export async function normalizePhoto(encoded:string):Promise<Buffer> {
 if(encoded.length>65536 || encoded.length%4!==0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))throw new BadRequestException('La imagen no tiene un formato válido.');
 const input=Buffer.from(encoded,'base64');
 if(!input.length || input.length>INPUT_LIMIT)throw new BadRequestException('La imagen comprimida supera el tamaño permitido.');
 const jpeg=input.length>3 && input[0]===0xff && input[1]===0xd8 && input[2]===0xff;
 const png=input.length>8 && input.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 if(!jpeg&&!png)throw new BadRequestException('Solo se admiten imágenes JPEG o PNG normalizadas.');
 try{
  const options={limitInputPixels:4*1024*1024,failOn:'warning' as const,sequentialRead:true};
  const metadata=await sharp(input,options).metadata();
  if(!['jpeg','png'].includes(metadata.format||'') || !metadata.width || !metadata.height || metadata.width*metadata.height>4*1024*1024 || (metadata.pages||1)>1)throw new Error('Unsupported image dimensions');
  for(const quality of [80,65,50]){
   // A new raster output strips EXIF, GPS, ICC and other source metadata.
   const output=await sharp(input,options).rotate().resize({width:512,height:512,fit:'inside',withoutEnlargement:true}).flatten({background:'#ffffff'}).jpeg({quality}).toBuffer();
   if(output.length<=PHOTO_LIMIT)return output;
  }
  const small=await sharp(input,options).rotate().resize({width:320,height:320,fit:'inside',withoutEnlargement:true}).flatten({background:'#ffffff'}).jpeg({quality:60}).toBuffer();
  if(small.length<=PHOTO_LIMIT)return small;
 }catch{throw new BadRequestException('No se pudo procesar la imagen. Usa una foto JPEG o PNG válida.');}
 throw new BadRequestException('La imagen no se pudo reducir al tamaño permitido.');
}
@Injectable()
export class PhotoService {
 constructor(private db:PrismaService){}
 async save(userId:string,imageBase64:string){
  const content=await normalizePhoto(imageBase64);
  const avatarUrl=`/api/users/${userId}/photo?v=${randomUUID()}`;
  await this.db.$transaction(async tx=>{
   await tx.profilePhoto.upsert({where:{userId},create:{userId,content:new Uint8Array(content)},update:{content:new Uint8Array(content)}});
   await tx.user.update({where:{id:userId},data:{avatarUrl}});
  });
  return {avatarUrl};
 }
 async read(userId:string){
  const photo=await this.db.profilePhoto.findUnique({where:{userId}});
  if(!photo)throw new NotFoundException('No hay una foto de perfil disponible.');
  return Buffer.from(photo.content);
 }
}
