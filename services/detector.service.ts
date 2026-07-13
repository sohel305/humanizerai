import { DetectionEngine } from '@/packages/engines/detection/detection.engine';
import { DetectionReport } from '@/packages/core/contracts/provider.interface';

export class DetectorService {
  private detectionEngine = new DetectionEngine();

  async detectText(text: string): Promise<DetectionReport> {
    return await this.detectionEngine.detect(text);
  }
}
