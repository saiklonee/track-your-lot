import { FactoryFrame } from '../../../../components/factory-frame';

/** The factory floor, People and Settings share this frame, so the sidebar stays. */
export default async function Layout({
  children,
  params,
}: LayoutProps<'/factories/[factoryId]'>) {
  const { factoryId } = await params;
  return <FactoryFrame factoryId={factoryId}>{children}</FactoryFrame>;
}
