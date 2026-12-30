import { PersonPage } from '../../../../../../components/person-page';

export default async function Page({
  params,
}: PageProps<'/factories/[factoryId]/people/[personId]'>) {
  const { factoryId, personId } = await params;
  return <PersonPage factoryId={factoryId} personId={personId} />;
}
