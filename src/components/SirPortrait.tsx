import Image from 'next/image';

export function SirPortrait({ priority = false }: { priority?: boolean }) {
  return (
    <div className="sir-portrait" aria-hidden="true">
      <Image src="/artwork/butler.webp" alt="" width={936} height={780} preload={priority} unoptimized />
    </div>
  );
}
