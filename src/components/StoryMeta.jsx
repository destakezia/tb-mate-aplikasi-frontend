import { CalendarDays, Eye, Heart, MessageCircle } from 'lucide-react';

export default function StoryMeta({ c }) {
  return (
    <div className="story-meta">
      <span><CalendarDays size={12} /> {c.tanggal}</span>
      <span><Eye size={12} /> {c.dilihat} kali dilihat</span>
      <span><Heart size={12} /> {c.suka} suka</span>
      <span><MessageCircle size={12} /> {c.komentar} komen</span>
    </div>
  );
}
