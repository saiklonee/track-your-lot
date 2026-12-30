import { FactoryBoard } from '../../../../components/factory-board';

export default async function Page({
  params,
}: PageProps<'/factories/[factoryId]'>) {
  const { factoryId } = await params;
  // The key starts the filters fresh when the factory changes.
  return <FactoryBoard key={factoryId} factoryId={factoryId} />;
}
