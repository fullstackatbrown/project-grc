import { cosmic } from './cosmic';
import type { NewsResource } from '@/types/news';

export async function getAllNews(): Promise<NewsResource[]> {
  try {
    const { objects } = await cosmic.objects
      .find({ type: 'news-resources' })
      .props('id,title,slug,metadata')
      .sort('-metadata.year')
      .status('published');

    return objects as NewsResource[];
  } catch {
    return [];
  }
}