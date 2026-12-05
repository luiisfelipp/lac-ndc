import 'reflect-metadata';
import sharp from 'sharp';
import {plainToInstance} from 'class-transformer';
import {validate} from 'class-validator';
import {normalizePhoto,PHOTO_LIMIT} from '../src/users/photo.service';
import {PhotoUploadDto,isManagedPhotoUrl} from '../src/users/photo.dto';
import {ProfileDto} from '../src/users/user.dto';

describe('Profile photo boundaries',()=>{
 it('decodes a real image, normalizes its dimensions and removes metadata',async()=>{
  const input=await sharp({create:{width:700,height:400,channels:3,background:'#3a7899'}}).withMetadata({orientation:6}).jpeg().toBuffer();
  expect((await sharp(input).metadata()).exif).toBeDefined();
  const output=await normalizePhoto(input.toString('base64'));const metadata=await sharp(output).metadata();
  expect(metadata.format).toBe('jpeg');expect(Math.max(metadata.width!,metadata.height!)).toBeLessThanOrEqual(512);expect(metadata.exif).toBeUndefined();expect(metadata.icc).toBeUndefined();expect(output.length).toBeLessThanOrEqual(PHOTO_LIMIT);
 });
 it('rejects SVG, corrupt raster input and oversized encoded data',async()=>{
  for(const input of [Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'),Buffer.from([255,216,255,0,0,1])])await expect(normalizePhoto(input.toString('base64'))).rejects.toMatchObject({status:400});
  await expect(normalizePhoto('A'.repeat(65540))).rejects.toMatchObject({status:400});
 });
 it('rejects a small compressed image with excessive decoded dimensions',async()=>{
  const input=await sharp({create:{width:4097,height:1024,channels:3,background:'white'}}).png({compressionLevel:9}).toBuffer();
  expect(input.length).toBeLessThan(48*1024);
  await expect(normalizePhoto(input.toString('base64'))).rejects.toMatchObject({status:400});
 });
 it('accepts only the canonical managed path or an existing HTTPS avatar URL',async()=>{
  const path='/api/users/11111111-1111-4111-8111-111111111111/photo?v=22222222-2222-4222-8222-222222222222';
  expect(isManagedPhotoUrl(path)).toBe(true);expect(isManagedPhotoUrl(path+'&url=https://elsewhere.example')).toBe(false);
  const profile={fullName:'Photo user',country:'Chile',position:'',institution:'',biography:'',expertise:[],technologies:[],interests:[]};
  for(const avatarUrl of [path,'https://example.org/avatar.jpg',null])expect(await validate(plainToInstance(ProfileDto,{...profile,avatarUrl}))).toHaveLength(0);
  expect((await validate(plainToInstance(ProfileDto,{...profile,avatarUrl:'/some/file.svg'}))).some(e=>e.property==='avatarUrl')).toBe(true);
  expect((await validate(plainToInstance(PhotoUploadDto,{imageBase64:'A'.repeat(65540)}))).length).toBeGreaterThan(0);
 });
});
