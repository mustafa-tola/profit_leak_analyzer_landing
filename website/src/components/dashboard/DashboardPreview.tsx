import { ChartLayer } from './ChartLayer';
import { DashboardLayout, type DashboardPreviewProps } from './DashboardLayout';

export function DashboardPreview(props: DashboardPreviewProps) {
  return <DashboardLayout {...props} Layer={ChartLayer} />;
}
