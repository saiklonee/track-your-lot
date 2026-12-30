import { SettingsPage } from '../../../../../components/settings-page';

export default async function Page({
  params,
}: PageProps<'/factories/[factoryId]/settings'>) {
  const { factoryId } = await params;
  return <SettingsPage factoryId={factoryId} />;
}
