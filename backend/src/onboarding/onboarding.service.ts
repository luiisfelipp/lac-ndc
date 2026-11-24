import {ConflictException,ForbiddenException,Injectable,NotFoundException} from '@nestjs/common';
import {Prisma} from '@prisma/client';
import {PrismaService} from '../prisma/prisma.service';
import {Identity} from '../auth/auth.guard';
import {EnrollmentDto,EvidenceDto,PathDto,ReviewDto} from './onboarding.dto';
const person={id:true,fullName:true};
const include={path:{include:{steps:{orderBy:{position:'asc' as const}}}},user:{select:person},evidence:{orderBy:[{submittedAt:'asc' as const},{id:'asc' as const}],include:{reviewer:{select:person}}}};
export function learningProgress(steps:{id:string;reviewDays:number|null}[],evidence:{stepId:string;status:string;reviewedAt:Date|null}[],now=new Date()) {
 const states=steps.map(step=>{const approvals=evidence.filter(e=>e.stepId===step.id&&e.status==='APPROVED'&&e.reviewedAt).sort((a,b)=>b.reviewedAt!.getTime()-a.reviewedAt!.getTime());const approved=approvals[0];const reviewDueAt=approved&&step.reviewDays?new Date(approved.reviewedAt!.getTime()+step.reviewDays*86400000):null;return {stepId:step.id,approved:!!approved,reviewDueAt,reviewDue:!!reviewDueAt&&reviewDueAt<=now,pending:evidence.some(e=>e.stepId===step.id&&e.status==='PENDING')};});
 return {steps:states,approved:states.filter(s=>s.approved).length,total:steps.length,current:states.filter(s=>s.approved&&!s.reviewDue).length,reviewDue:states.filter(s=>s.reviewDue).length};
}
@Injectable() export class OnboardingService {
 constructor(private db:PrismaService){}
 paths(){return this.db.learningPath.findMany({include:{steps:{orderBy:{position:'asc'}}},orderBy:{title:'asc'}});}
 async create(dto:PathDto){try{return await this.db.learningPath.create({data:{slug:dto.slug,title:dto.title,description:dto.description,technicalRole:dto.technicalRole,steps:{create:dto.steps.map((step,position)=>({...step,position}))}},include:{steps:true}});}catch(e){if(e instanceof Prisma.PrismaClientKnownRequestError&&e.code==='P2002')throw new ConflictException('Usa un identificador de versión diferente para esta ruta.');throw e;}}
 async enroll(dto:EnrollmentDto,user:Identity){const userId=dto.userId||user.id;if(userId!==user.id&&user.role!=='ADMIN')throw new ForbiddenException('No puedes asignar rutas a otros usuarios.');if(!await this.db.learningPath.findUnique({where:{id:dto.pathId}})||!await this.db.user.findUnique({where:{id:userId}}))throw new NotFoundException('Ruta o usuario no encontrado.');return this.db.learningEnrollment.upsert({where:{userId_pathId:{userId,pathId:dto.pathId}},create:{userId,pathId:dto.pathId},update:{}});}
 async list(user:Identity,team=false){if(team&&user.role!=='ADMIN')throw new ForbiddenException();const enrollments=await this.db.learningEnrollment.findMany({where:team?{}:{userId:user.id},include,orderBy:{createdAt:'desc'}});return enrollments.map(e=>({...e,progress:learningProgress(e.path.steps,e.evidence)}));}
 async submit(id:string,dto:EvidenceDto,user:Identity){
 return this.db.$transaction(async tx=>{
  const e=await tx.learningEnrollment.findUnique({where:{id},include});if(!e)throw new NotFoundException('Inscripción no encontrada.');if(e.userId!==user.id)throw new ForbiddenException('Solo puedes presentar tus propias evidencias.');
  // Lock the enrollment to serialize simultaneous submissions and prerequisite changes.
  await tx.$queryRaw`SELECT id FROM "LearningEnrollment" WHERE id = ${id}::uuid FOR UPDATE`;
  const evidence=await tx.learningEvidence.findMany({where:{enrollmentId:id}}),step=e.path.steps.find(s=>s.id===dto.stepId);if(!step)throw new NotFoundException('El hito no pertenece a la ruta.');
  const progress=learningProgress(e.path.steps,evidence);if(progress.steps.some((s,i)=>i<step.position&&(!s.approved||s.reviewDue)))throw new ConflictException('Completa y mantén vigentes los hitos anteriores.');
  if(evidence.some(x=>x.stepId===step.id&&x.status==='PENDING'))throw new ConflictException('Ya hay una evidencia pendiente para este hito.');
  return tx.learningEvidence.create({data:{enrollmentId:id,stepId:step.id,evidence:dto.evidence}});
 });}
 async review(id:string,dto:ReviewDto,user:Identity){if(user.role!=='ADMIN')throw new ForbiddenException();return this.db.$transaction(async tx=>{
  const e=await tx.learningEvidence.findUnique({where:{id},include:{enrollment:true}});if(!e)throw new NotFoundException('Evidencia no encontrada.');if(e.enrollment.userId===user.id)throw new ForbiddenException('La revisión requiere otra persona.');
  await tx.$queryRaw`SELECT id FROM "LearningEnrollment" WHERE id = ${e.enrollmentId}::uuid FOR UPDATE`;
  const updated=await tx.learningEvidence.updateMany({where:{id,status:'PENDING'},data:{...dto,reviewerId:user.id,reviewedAt:new Date()}});if(updated.count!==1)throw new ConflictException('Esta evidencia ya fue revisada.');return {reviewed:true};
 });}
}
