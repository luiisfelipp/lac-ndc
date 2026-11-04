import {integrationContext} from './integration-support';
describe('Discussions, replies, likes and accepted answers',()=>{
 let ctx:Awaited<ReturnType<typeof integrationContext>>,author:{id:string;cookie:string[]},other:{id:string;cookie:string[]},admin:{id:string;cookie:string[]},postId:string,otherPostId:string,commentId:string,otherCommentId:string;
 const post={title:'Calibration of regional seismic data',content:'A technical question about calibration.',category:'SEISMOLOGY',tags:['Calibration','python']};
 beforeAll(async()=>{ctx=await integrationContext();author=await ctx.account('author');other=await ctx.account('other');admin=await ctx.account('moderator',true);},30000);
 afterAll(async()=>{await ctx?.close();});
 it('derives author from session and persists searchable normalized tags',async()=>{
  await ctx.call('post','/posts',author.cookie).send({...post,authorId:other.id}).expect(400);
  const r=await ctx.call('post','/posts',author.cookie).send(post).expect(201);postId=r.body.id;
  const r2=await ctx.call('post','/posts',other.cookie).send({...post,title:'Another post',category:'GENERAL',tags:[]}).expect(201);otherPostId=r2.body.id;
  const result=await ctx.call('get','/posts?q=calibration&category=SEISMOLOGY&tag=calibration',other.cookie).expect(200);
  expect(result.body.items.some((p:any)=>p.id===postId&&p.authorId===author.id)).toBe(true);
  const none=await ctx.call('get','/posts?tag=no-match',other.cookie).expect(200);expect(none.body.items).toHaveLength(0);
 });
 it('enforces post ownership and permits administrator moderation',async()=>{
  await ctx.call('patch','/posts/'+postId,other.cookie).send(post).expect(403);
  await ctx.call('delete','/posts/'+postId,other.cookie).send({}).expect(403);
  await ctx.call('patch','/posts/'+postId,admin.cookie).send({...post,content:'Moderated content'}).expect(200);
 });
 it('keeps likes unique and unlike idempotent',async()=>{
  await Promise.all([1,2,3].map(()=>ctx.call('put',`/posts/${postId}/like`,other.cookie).send({}).expect(200)));
  const res=await ctx.call('get','/posts/'+postId,other.cookie).expect(200);expect(res.body._count.likes).toBe(1);expect(res.body.likedByMe).toBe(true);
  await ctx.call('delete',`/posts/${postId}/like`,other.cookie).send({}).expect(200);
  const r=await ctx.call('delete',`/posts/${postId}/like`,other.cookie).send({}).expect(200);expect(r.body._count.likes).toBe(0);
 });
 it('supports replies and rejects cross-post parent comments',async()=>{
  const a=await ctx.call('post',`/posts/${postId}/comments`,other.cookie).send({content:'A useful response'}).expect(201);commentId=a.body.id;
  const b=await ctx.call('post',`/posts/${otherPostId}/comments`,other.cookie).send({content:'Unrelated answer'}).expect(201);otherCommentId=b.body.id;
  await ctx.call('post',`/posts/${postId}/comments`,author.cookie).send({content:'Thanks',parentId:commentId}).expect(201);
  await ctx.call('post',`/posts/${postId}/comments`,author.cookie).send({content:'Wrong parent',parentId:otherCommentId}).expect(404);
 });
 it('only lets the original author accept one response from the same post',async()=>{
  await ctx.call('put',`/posts/${postId}/accepted-answer`,other.cookie).send({commentId}).expect(403);
  await ctx.call('put',`/posts/${postId}/accepted-answer`,admin.cookie).send({commentId}).expect(403);
  await ctx.call('put',`/posts/${postId}/accepted-answer`,author.cookie).send({commentId:otherCommentId}).expect(404);
  const accepted=await ctx.call('put',`/posts/${postId}/accepted-answer`,author.cookie).send({commentId}).expect(200);expect(accepted.body.acceptedAnswerId).toBe(commentId);
  const removed=await ctx.call('put',`/posts/${postId}/accepted-answer`,author.cookie).send({commentId:null}).expect(200);expect(removed.body.acceptedAnswerId).toBeNull();
  await ctx.call('put',`/posts/${postId}/accepted-answer`,author.cookie).send({commentId}).expect(200);
 });
 it('moderates comments and safely clears accepted answers on deletion',async()=>{
  await ctx.call('delete','/comments/'+commentId,author.cookie).send({}).expect(403);
  await ctx.call('delete','/comments/'+commentId,admin.cookie).send({}).expect(204);
  const res=await ctx.call('get','/posts/'+postId,author.cookie).expect(200);expect(res.body.acceptedAnswerId).toBeNull();expect(res.body._count.comments).toBe(0);
  await ctx.call('delete','/posts/'+postId,author.cookie).send({}).expect(204);
  await ctx.call('get','/posts/'+postId,author.cookie).expect(404);
 });
});
