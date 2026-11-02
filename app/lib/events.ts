import { cosmic } from './cosmic';
import type { GRCEvent } from '@/types/event';

export async function getAllEvents(): Promise<GRCEvent[]> {
  try {
    const { objects } = await cosmic.objects
      .find({ type: 'events' })
      .props('id,title,slug,metadata')
      .sort('-created_at')
      .status('published');

    return objects as GRCEvent[];
  } catch {
    return [];
  }
}