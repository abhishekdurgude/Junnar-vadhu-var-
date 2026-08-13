import type { ProfileType } from '../types';

const PREFIX: Record<ProfileType, string> = {
  male: 'JM',
  female: 'JF',
  divorced_male: 'JDM',
  divorced_female: 'JDF',
};

export function profileCode(id: string, profileType: ProfileType): string {
  const short = id.replace(/-/g, '').slice(0, 4).toUpperCase();
  return `${PREFIX[profileType]}${short}`;
}
