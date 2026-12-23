import { Breadcrumb } from '../ui/Breadcrumb'
export function PageBreadcrumb({ title, inverse = false }: { title: string; inverse?: boolean }) {
  return <Breadcrumb inverse={inverse} items={[{ label: 'Home', to: '/' }, { label: title }]} />
}

