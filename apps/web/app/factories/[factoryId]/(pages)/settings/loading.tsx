import { PageLoading } from '../../../../../components/page-frame';
import { SettingsSkeleton } from '../../../../../components/skeletons';

export default function LoadingPage() {
  return (
    <PageLoading what="the settings">
      <SettingsSkeleton />
    </PageLoading>
  );
}
