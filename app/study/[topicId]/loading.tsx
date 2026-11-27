import { Skel } from '@/components/Skeleton';

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 px-5 pb-7 pt-4 md:px-12 md:pt-7">
      <div className="flex items-center gap-2"><Skel className="h-10 w-10 rounded-full" /><span className="flex-1" /><Skel className="h-10 w-28 rounded-full" /><Skel className="h-10 w-20 rounded-full" /></div>
      <Skel className="mx-auto h-4 w-40" />
      <div className="flex flex-1 items-center justify-center"><Skel className="h-[26rem] w-full rounded-[32px] md:max-w-[720px] md:rounded-[40px]" /></div>
    </div>
  );
}
