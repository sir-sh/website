'use client';

import dynamic from 'next/dynamic';
import type { BotAvatarProps } from 'bot-avatars';
import { useMotion } from './SceneMotion';

const BotAvatar = dynamic(() => import('bot-avatars').then(module => module.BotAvatar), { ssr: false });

const faces = {
  Scout: { type: 'droid', color: '#62caff', seed: .13 },
  Editor: { type: 'cat', color: '#ffac62', seed: .52 },
  Reviewer: { type: 'clover', color: '#6cedc1', glasses: 'round', seed: .87 },
  Website: { type: 'cloud', color: '#7fcfff', seed: .26 },
  CLI: { type: 'mech', color: '#b3a0ff', seed: .69 },
  Research: { type: 'drop', color: '#64e6da', seed: .45 },
} satisfies Record<string, BotAvatarProps>;

export type AgentName = keyof typeof faces;

export function isAgent(name: string): name is AgentName {
  return Object.hasOwn(faces, name);
}

// The adjacent text identifies each agent. Keep canvas out of focus and speech.
export function AgentAvatar({ name, working = false, size = 40 }: {
  name: AgentName; working?: boolean; size?: number;
}) {
  const motion = useMotion();
  return <span aria-hidden="true" data-agent={name} style={{
    display: 'inline-flex', flex: 'none', width: size, height: size, pointerEvents: 'none',
  }}>
    <BotAvatar {...faces[name]} size={size} theme="dark" face="mouth" interactive={false}
      state={working ? 'working' : 'default'} paused={motion !== 'active'}
      jumpEvery={0} jumpSpin={0} jumpHeight={12} turn={.6} />
  </span>;
}
