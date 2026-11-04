import { describe, it, expect } from 'vitest';
import { profileForm, profileInput } from './profile-form.component';
describe('Professional profile form', () => {
 it('requires professional identity and validates avatar URL', () => {
  const form = profileForm(); expect(form.invalid).toBe(true);
  form.patchValue({ fullName: 'Ana Pérez', country: 'Chile' }); expect(form.valid).toBe(true);
  form.patchValue({ avatarUrl: 'javascript:alert(1)' }); expect(form.invalid).toBe(true);
 });
 it('normalizes tag input without duplicating expertise', () => {
  const form = profileForm(); form.patchValue({ fullName: ' Ana Pérez ', country: ' Chile ', expertise: 'Seismology, Python, Seismology, ', technologies: 'Linux', interests: '' });
  expect(profileInput(form)).toMatchObject({ fullName: 'Ana Pérez', country: 'Chile', expertise: ['Seismology', 'Python'], technologies: ['Linux'], interests: [], avatarUrl: null });
 });
});
