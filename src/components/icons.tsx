import {
  BarChart3, BookOpen, Boxes, BrainCircuit, ChartNoAxesCombined, ClipboardCheck,
  Cloud, CodeXml, GraduationCap, MessagesSquare,
} from 'lucide-react';

const icons = {
  analytics: BarChart3, evaluation: ClipboardCheck, school: GraduationCap,
  performance: ChartNoAxesCombined, assessment: BookOpen, tutor: MessagesSquare,
  software: CodeXml, intelligence: BrainCircuit, data: Boxes, cloud: Cloud,
};

export function CatalogIcon({ name, size = 20 }: { name: keyof typeof icons; size?: number }) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" size={size} strokeWidth={1.65} />;
}
