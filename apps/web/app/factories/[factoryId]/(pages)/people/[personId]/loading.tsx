import { PageLoading } from '../../../../../../components/page-frame';
import { PersonSkeleton } from '../../../../../../components/skeletons';

export default function LoadingPage() {
  return (
    <PageLoading what="the profile">
      <PersonSkeleton />
    </PageLoading>
  );
}
