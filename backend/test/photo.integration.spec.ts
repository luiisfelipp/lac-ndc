import request from 'supertest';
import sharp from 'sharp';
import {integrationContext} from './integration-support';

describe('Authenticated profile photos',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,owner:{id:string;cookie:string[]},peer:{id:string;cookie:string[]},imageBase64:string,avatarUrl:string;
 beforeAll(async()=>{ctx=await integrationContext();owner=await ctx.account('photo-owner');peer=await ctx.account('photo-peer');imageBase64=(await sharp({create:{width:64,height:48,channels:3,background:'#2879a1'}}).withMetadata({orientation:1}).jpeg().toBuffer()).toString('base64');},30000);
 afterAll(async()=>{await ctx?.close();});
 it('requires authentication for both upload and image access',async()=>{
  await ctx.call('post','/users/me/photo').send({imageBase64}).expect(401);
  await ctx.call('get','/users/'+owner.id+'/photo').expect(401);
 });
 it('updates only the current member and keeps the photo bytes out of profiles',async()=>{
  const before=await ctx.db.user.findUniqueOrThrow({where:{id:owner.id}});
  const r=await ctx.call('post','/users/me/photo',owner.cookie).send({imageBase64}).expect(200);avatarUrl=r.body.avatarUrl;
  expect(avatarUrl).toMatch(new RegExp('^/api/users/'+owner.id+'/photo\\?v='));
  const after=await ctx.db.user.findUniqueOrThrow({where:{id:owner.id}});
  expect(after.avatarUrl).toBe(avatarUrl);for(const key of ['fullName','country','institution','email','ndcId','role'] as const)expect(after[key]).toEqual(before[key]);
  const profile=await ctx.call('get','/users/'+owner.id,peer.cookie).expect(200);expect(profile.body.avatarUrl).toBe(avatarUrl);expect(profile.body.profilePhoto).toBeUndefined();expect(profile.body.content).toBeUndefined();
  expect(await ctx.db.profilePhoto.count({where:{userId:owner.id}})).toBe(1);
 });
 it('serves a normalized raster only to authenticated members with private cache headers',async()=>{
  const r=await request(ctx.app.getHttpServer()).get(avatarUrl).set('Cookie',peer.cookie).expect(200).expect('Content-Type',/image\/jpeg/).expect('Cache-Control','private, no-store').expect('X-Content-Type-Options','nosniff');
  const metadata=await sharp(r.body).metadata();expect(metadata.format).toBe('jpeg');expect(metadata.exif).toBeUndefined();expect(metadata.width).toBeLessThanOrEqual(512);
  await ctx.call('get','/users/'+peer.id+'/photo',owner.cookie).expect(404);
 });
 it('replaces a single own image, rejects forged ownership and bounds the request body',async()=>{
  const next=await ctx.call('post','/users/me/photo',owner.cookie).send({imageBase64}).expect(200);expect(next.body.avatarUrl).not.toBe(avatarUrl);
  expect(await ctx.db.profilePhoto.count({where:{userId:owner.id}})).toBe(1);
  await ctx.call('post','/users/me/photo',owner.cookie).send({imageBase64,userId:peer.id}).expect(400);
  await ctx.call('post','/users/me/photo',owner.cookie).send({imageBase64:Buffer.from('<svg></svg>').toString('base64')}).expect(400);
  await ctx.call('post','/users/me/photo',owner.cookie).send({imageBase64:'A'.repeat(150000)}).expect(413);
  expect(await ctx.db.profilePhoto.count({where:{userId:peer.id}})).toBe(0);
 });
});
