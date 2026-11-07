import { cosmic } from './cosmic';
import type { Member } from '@/types/member';

export async function getAllMembers(): Promise<Member[]> {
  try {
    const { objects } = await cosmic.objects
      .find({ type: 'members' })
      .props('id,title,slug,metadata')
      .sort('title')
      .status('published');

    return objects as Member[];
  } catch {
    return [];
  }
}