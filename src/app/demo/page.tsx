import type { Metadata } from 'next';
import { Conversation } from './Conversation';

export const metadata: Metadata = {
  title: 'Talk to Sir · Interactive dashboard',
  description: 'Ask Sir about sample earnings, workflows and schedules by voice or text. Watch the dashboard adapt as you go.',
};

export default function DemoPage() {
  return <Conversation />;
}
