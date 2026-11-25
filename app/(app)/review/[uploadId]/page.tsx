import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ReviewClient from './ReviewClient';

export default async function Review({ params }: { params: Promise<{ uploadId: string }> }) {
  const { uploadId } = await params;
  const sb = await supabaseServer();
  const { data } = await sb.from('topics').select('id, title, cards(count)').eq('upload_id', uploadId).order('position');
  if (!data?.length) redirect('/library');
  return <ReviewClient topics={data.map((t: any) => ({ id: t.id, title: t.title, count: t.cards?.[0]?.count ?? 0 }))} />;
}
