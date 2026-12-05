import {describe,it,expect} from 'vitest';
import {prepareProfilePhoto} from './profile-photo-image';
describe('Profile photo source validation',()=>{
 it('rejects SVG before browser decoding or upload',async()=>{
  await expect(prepareProfilePhoto(new File(['<svg></svg>'],'avatar.svg',{type:'image/svg+xml'}))).rejects.toThrow('No se admite SVG');
 });
 it('rejects empty or oversized raster sources before decoding',async()=>{
  await expect(prepareProfilePhoto(new File([],'empty.jpg',{type:'image/jpeg'}))).rejects.toThrow('5 MB');
  await expect(prepareProfilePhoto(new File([new Uint8Array(5*1024*1024+1)],'large.jpg',{type:'image/jpeg'}))).rejects.toThrow('5 MB');
 });
});
