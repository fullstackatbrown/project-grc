import { cosmic } from './cosmic';
import type { Client } from '@/types/client';

export async function getAllClients(): Promise<Client[]> {
  try {
    const { objects } = await cosmic.objects
      .find({ type: 'clients' })
      .props('id,title,slug,metadata')
      .sort('title')
      .status('published');

    return objects as Client[];
  } catch {
    return [];
  }
}