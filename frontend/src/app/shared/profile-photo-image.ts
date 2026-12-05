const MAX_SOURCE_BYTES=5*1024*1024;
const MAX_UPLOAD_BYTES=48*1024;
function blobFromCanvas(canvas:HTMLCanvasElement,quality:number):Promise<Blob>{
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('No se pudo preparar la imagen.')),'image/jpeg',quality));
}
function base64(blob:Blob):Promise<string>{
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('No se pudo leer la imagen.'));reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(blob);});
}
export async function prepareProfilePhoto(file:File):Promise<string>{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Selecciona una foto JPEG, PNG o WebP. No se admite SVG.');
 if(!file.size || file.size>MAX_SOURCE_BYTES)throw new Error('La foto debe pesar como máximo 5 MB.');
 let bitmap:ImageBitmap;
 try{bitmap=await createImageBitmap(file);}catch{throw new Error('No se pudo abrir la imagen. Selecciona una foto válida.');}
 try{
  if(!bitmap.width || !bitmap.height || bitmap.width*bitmap.height>20*1024*1024)throw new Error('La imagen es demasiado grande. Usa una foto de hasta 20 megapíxeles.');
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Tu navegador no permite preparar la imagen.');
  for(const dimension of [512,320]){
   const scale=Math.min(1,dimension/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   for(const quality of [.8,.65,.5]){const output=await blobFromCanvas(canvas,quality);if(output.size<=MAX_UPLOAD_BYTES)return base64(output);}
  }
  throw new Error('La foto no se pudo reducir. Prueba con una imagen más pequeña.');
 }finally{bitmap.close();}
}
