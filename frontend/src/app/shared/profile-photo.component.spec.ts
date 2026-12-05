import {TestBed} from '@angular/core/testing';
import {describe,it,expect,vi,beforeEach} from 'vitest';
import {AuthService} from '../services/auth.service';
import {ProfilePhotoComponent,PROFILE_PHOTO_PREPARER} from './profile-photo.component';
const prepare=vi.fn();
describe('Personal profile photo control',()=>{
 const uploadProfilePhoto=vi.fn();
 beforeEach(()=>{prepare.mockReset();uploadProfilePhoto.mockReset();TestBed.configureTestingModule({imports:[ProfilePhotoComponent],providers:[{provide:PROFILE_PHOTO_PREPARER,useValue:prepare},{provide:AuthService,useValue:{uploadProfilePhoto}}]});});
 it('uploads the normalized raster and emits the saved image URL',async()=>{
  prepare.mockResolvedValue('normalized-base64');uploadProfilePhoto.mockResolvedValue('/api/users/user/photo?v=version');
  const f=TestBed.createComponent(ProfilePhotoComponent),saved=vi.fn();f.componentInstance.uploaded.subscribe(saved);f.detectChanges();
  const input=f.nativeElement.querySelector('input') as HTMLInputElement;
  Object.defineProperty(input,'files',{value:[new File(['test'],'photo.jpg',{type:'image/jpeg'})]});input.dispatchEvent(new Event('change'));
  await f.whenStable();f.detectChanges();
  expect(uploadProfilePhoto).toHaveBeenCalledWith('normalized-base64');expect(saved).toHaveBeenCalledWith('/api/users/user/photo?v=version');expect(f.nativeElement.textContent).toContain('Foto actualizada');
 });
 it('reports source errors without sending an upload',async()=>{
  prepare.mockRejectedValue(new Error('No se admite SVG.'));
  const f=TestBed.createComponent(ProfilePhotoComponent);f.detectChanges();const input=f.nativeElement.querySelector('input') as HTMLInputElement;
  Object.defineProperty(input,'files',{value:[new File(['test'],'photo.svg',{type:'image/svg+xml'})]});input.dispatchEvent(new Event('change'));
  await f.whenStable();f.detectChanges();expect(uploadProfilePhoto).not.toHaveBeenCalled();expect(f.nativeElement.querySelector('[role=alert]')?.textContent).toContain('No se admite SVG');
 });
});
