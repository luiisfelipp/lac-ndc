import {Prisma} from '@prisma/client';
import {ConflictException,Injectable,NotFoundException} from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service';
import {RegisterDto} from '../users/user.dto';
export const PENDING_MESSAGE='Solicitud recibida. Un administrador debe verificar tu identidad y autorizar la activación. Todavía no puedes iniciar sesión. Después de la aprobación podrás usar la contraseña que elegiste.';
@Injectable()
export class RegistrationService {
 constructor(private db:PrismaService){}
 async request(userId:string,dto:RegisterDto,passwordHash:string){
  try{await this.db.$transaction(async tx=>{
   const user=await tx.user.findUnique({where:{id:userId}});
   if(!user?.isProvisional||user.passwordHash)throw new ConflictException('Este correo ya tiene una cuenta. Inicia sesión.');
   const old=await tx.registrationRequest.findUnique({where:{userId}});
   if(old?.status==='PENDING')throw new ConflictException('Ya existe una solicitud pendiente para este correo. Espera la revisión del administrador.');
   if(old?.status==='APPROVED')throw new ConflictException('Este correo ya tiene una cuenta. Inicia sesión.');
   const data={passwordHash,fullName:dto.fullName,country:dto.country,institution:dto.institution,status:'PENDING' as const,requestedAt:new Date(),reviewedAt:null,reviewerId:null};
   if(old){
    const changed=await tx.registrationRequest.updateMany({where:{id:old.id,status:'REJECTED'},data});
    if(changed.count!==1)throw new ConflictException('Ya existe una solicitud pendiente para este correo. Espera la revisión del administrador.');
   }else await tx.registrationRequest.create({data:{userId,...data}});
  });
  }catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==='P2002')throw new ConflictException('Ya existe una solicitud pendiente para este correo. Espera la revisión del administrador.');throw error;}
  return {pendingApproval:true as const,message:PENDING_MESSAGE};
 }
 list(){return this.db.registrationRequest.findMany({where:{status:'PENDING'},take:100,orderBy:{requestedAt:'asc'},select:{id:true,fullName:true,country:true,institution:true,requestedAt:true,user:{select:{id:true,email:true,fullName:true,country:true,institution:true,ndc:{select:{name:true}}}}}});}
 async review(id:string,reviewerId:string,approve:boolean){
  return this.db.$transaction(async tx=>{
   const request=await tx.registrationRequest.findUnique({where:{id}});
   if(!request)throw new NotFoundException('Solicitud no encontrada.');
   if(request.userId===reviewerId)throw new ConflictException('Otro administrador debe revisar tu solicitud.');
   if(request.status!=='PENDING'||!request.passwordHash)throw new ConflictException('Esta solicitud ya fue revisada.');
   const changed=await tx.registrationRequest.updateMany({where:{id,status:'PENDING'},data:{status:approve?'APPROVED':'REJECTED',reviewerId,reviewedAt:new Date(),passwordHash:null}});
   if(changed.count!==1)throw new ConflictException('Esta solicitud ya fue revisada.');
   if(approve){
    const user=await tx.user.updateMany({where:{id:request.userId,isProvisional:true,passwordHash:null},data:{passwordHash:request.passwordHash,isProvisional:false,role:'USER'}});
    if(user.count!==1)throw new ConflictException('El perfil cambió. Revisa la solicitud nuevamente.');
    await tx.session.deleteMany({where:{userId:request.userId}});
   }
   return {status:approve?'APPROVED':'REJECTED'};
  });
 }
}
