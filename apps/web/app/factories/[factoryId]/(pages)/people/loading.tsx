import { PageLoading } from '../../../../../components/page-frame';
import { PeopleSkeleton } from '../../../../../components/skeletons';

export default function LoadingPage() {
  return (
    <PageLoading what="the people">
      <PeopleSkeleton />
    </PageLoading>
  );
}
