import { CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace } from "three";

export interface TextSpriteStyle {
  readonly color: string;
  readonly size: number;
}

const CANVAS_SIZE_PIXELS = 128;
const SINGLE_LETTER_FONT_PIXELS = 88;
const NUMBER_FONT_PIXELS = 52;

function drawCenteredText(context: CanvasRenderingContext2D, text: string, color: string): void {
  const center = CANVAS_SIZE_PIXELS / 2;
  const fontPixels = text.length > 1 ? NUMBER_FONT_PIXELS : SINGLE_LETTER_FONT_PIXELS;
  context.font = `800 ${fontPixels}px system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.lineWidth = 10;
  context.strokeStyle = "rgba(0, 0, 0, 0.85)";
  context.strokeText(text, center, center);
  context.fillStyle = color;
  context.fillText(text, center, center);
}

function createTextCanvas(text: string, color: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_SIZE_PIXELS;
  canvas.height = CANVAS_SIZE_PIXELS;
  const context = canvas.getContext("2d");
  if (context) drawCenteredText(context, text, color);
  return canvas;
}

export function createTextSprite(text: string, style: TextSpriteStyle): Sprite {
  const texture = new CanvasTexture(createTextCanvas(text, style.color));
  texture.colorSpace = SRGBColorSpace;
  const material = new SpriteMaterial({ map: texture, depthTest: false, transparent: true });
  const sprite = new Sprite(material);
  sprite.scale.set(style.size, style.size, 1);
  return sprite;
}
