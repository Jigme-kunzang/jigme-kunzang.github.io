declare module "ml5" {
  export interface Ml5Keypoint {
    readonly x: number;
    readonly y: number;
    readonly name: string;
  }

  export interface Ml5Hand {
    readonly keypoints: readonly Ml5Keypoint[];
    readonly confidence: number;
  }

  export interface Ml5HandPoseOptions {
    readonly maxHands?: number;
    readonly modelType?: "lite" | "full";
    readonly runtime?: "tfjs" | "mediapipe";
    readonly flipped?: boolean;
  }

  export interface Ml5HandPose {
    readonly ready: Promise<unknown>;
    readonly model: { dispose(): void } | null;
    detect(media: HTMLVideoElement): Promise<readonly Ml5Hand[]>;
  }

  export interface Ml5 {
    handPose(options: Ml5HandPoseOptions): Ml5HandPose;
  }

  const ml5: Ml5;
  export default ml5;
}
