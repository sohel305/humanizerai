import { CapabilityType, UserIntent } from './types';

export class CapabilityRouter {
  resolve(intent: UserIntent): CapabilityType {
    switch (intent.mode) {
      case 'grammar':
        return 'grammar';
      case 'humanize':
      case 'paraphrase':
      case 'tone':
      default:
        return 'generation';
    }
  }
}
