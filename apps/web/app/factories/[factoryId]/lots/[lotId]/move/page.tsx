import { PhoneMove } from '../../../../../../components/phone-move';

export default async function Page({
  params,
}: PageProps<'/factories/[factoryId]/lots/[lotId]/move'>) {
  const { factoryId, lotId } = await params;
  return <PhoneMove factoryId={factoryId} lotId={lotId} />;
}
