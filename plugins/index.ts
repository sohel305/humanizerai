import { FeatureRegistry } from '@/packages/platform/registry/feature.registry';
import { humanizerPlugin } from './humanizer';
import { grammarPlugin } from './grammar';
import { tonePlugin } from './tone';
import { paraphrasePlugin } from './paraphrase';

export const firstPartyPlugins = [
  humanizerPlugin,
  grammarPlugin,
  tonePlugin,
  paraphrasePlugin,
];

export async function initializeFirstPartyPlugins(): Promise<void> {
  for (const plugin of firstPartyPlugins) {
    await FeatureRegistry.registerPlugin(plugin);
  }
}
