import { PeoplePage } from '../../../../../components/people-page';

export default async function Page({
  params,
}: PageProps<'/factories/[factoryId]/people'>) {
  const { factoryId } = await params;
  return <PeoplePage factoryId={factoryId} />;
}
