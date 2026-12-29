import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const CONFIGURED_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-helium';

const ColorSchema = z.object({
  name: z.string().min(1).max(60),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/).catch('#24243A'),
  why: z.string().min(1).max(200),
});

const OutfitSchema = z.object({
  title: z.string().min(1).max(100),
  top: z.string().min(1).max(200),
  bottom: z.string().min(1).max(200),
  layerOrAlternative: z.string().max(200).default('Optional tailored layer or scarf'),
  colors: z.string().min(1).max(160),
  occasion: z.string().min(1).max(80),
  tip: z.string().min(1).max(240),
});

const HairstyleSchema = z.object({
  name: z.string().min(1).max(100),
  length: z.string().min(1).max(40),
  styling: z.string().min(1).max(240),
  maintenance: z.string().min(1).max(200),
});

const FootwearSchema = z.object({
  category: z.string().min(1).max(60),
  style: z.string().min(1).max(140),
  color: z.string().min(1).max(80),
  pairsWith: z.string().min(1).max(180),
});

const AccessorySchema = z.object({
  category: z.string().min(1).max(60),
  item: z.string().min(1).max(140),
  stylingNote: z.string().min(1).max(200),
});

const CompleteLookSchema = z.object({
  lookType: z.string().min(1).max(80),
  headline: z.string().min(1).max(120),
  clothing: z.string().min(1).max(320),
  hairstyle: z.string().min(1).max(200),
  footwear: z.string().min(1).max(180),
  accessories: z.string().min(1).max(220),
  colorStory: z.string().min(1).max(140),
});

export const FashionAnalysisSchema = z.object({
  title: z.string().min(1).max(140),
  summary: z.string().min(1).max(1000),
  observedNotes: z.string().min(1).max(850),
  budgetEstimate: z.string().max(140).default('Flexible across everyday to investment pieces'),
  suggestedColors: z.array(ColorSchema).min(1).max(6),
  outfits: z.array(OutfitSchema).max(4),
  hairstyles: z.array(HairstyleSchema).max(4),
  footwear: z.array(FootwearSchema).max(4),
  accessories: z.array(AccessorySchema).max(6),
  completeLooks: z.array(CompleteLookSchema).min(1).max(3),
  stylingTips: z.array(z.string().min(1).max(220)).min(1).max(6),
});

export type FashionAnalysisResult = z.infer<typeof FashionAnalysisSchema>;

const RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Short inspiring title for this styling session.' },
    summary: { type: 'string', description: 'Warm, encouraging 2-3 sentence summary of the styling direction.' },
    observedNotes: {
      type: 'string',
      description: 'Respectful note describing only clearly visible clothing/styling cues and photo framing; never assert certainty about body measurements, skin undertone, age, or sensitive traits.',
    },
    budgetEstimate: {
      type: 'string',
      description: 'Practical budget guidance tied to user budget preference if provided.',
    },
    suggestedColors: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          hex: { type: 'string', description: 'Valid 6-digit hex color like #2E4057.' },
          why: { type: 'string' },
        },
        required: ['name', 'hex', 'why'],
      },
    },
    outfits: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          top: { type: 'string' },
          bottom: { type: 'string' },
          layerOrAlternative: { type: 'string' },
          colors: { type: 'string' },
          occasion: { type: 'string' },
          tip: { type: 'string' },
        },
        required: ['title', 'top', 'bottom', 'layerOrAlternative', 'colors', 'occasion', 'tip'],
      },
    },
    hairstyles: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          length: { type: 'string', description: 'Short, Medium, or Long.' },
          styling: { type: 'string' },
          maintenance: { type: 'string' },
        },
        required: ['name', 'length', 'styling', 'maintenance'],
      },
    },
    footwear: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          style: { type: 'string' },
          color: { type: 'string' },
          pairsWith: { type: 'string' },
        },
        required: ['category', 'style', 'color', 'pairsWith'],
      },
    },
    accessories: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          item: { type: 'string' },
          stylingNote: { type: 'string' },
        },
        required: ['category', 'item', 'stylingNote'],
      },
    },
    completeLooks: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          lookType: { type: 'string', description: 'Casual Look, Formal Look, or Party / Special Occasion Look.' },
          headline: { type: 'string' },
          clothing: { type: 'string' },
          hairstyle: { type: 'string' },
          footwear: { type: 'string' },
          accessories: { type: 'string' },
          colorStory: { type: 'string' },
        },
        required: ['lookType', 'headline', 'clothing', 'hairstyle', 'footwear', 'accessories', 'colorStory'],
      },
    },
    stylingTips: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'title',
    'summary',
    'observedNotes',
    'budgetEstimate',
    'suggestedColors',
    'outfits',
    'hairstyles',
    'footwear',
    'accessories',
    'completeLooks',
    'stylingTips',
  ],
};

export interface AnalyzeFashionInput {
  imageBuffer: Buffer;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  imageType: 'full-body' | 'upper-body' | 'face';
  requestedCategories: string[];
  preferredStyle?: string;
  occasion?: string;
  budgetRange?: string;
  preferredColors?: string;
  clothingPreferences?: string;
  variationHint?: string;
}

const SYSTEM_INSTRUCTION = `You are STYLEMATE AI, a warm, upbeat, practical, and deeply inclusive personal fashion stylist.
Analyze the uploaded photo alongside the user's stated preferences to craft personalized, wearable styling advice.

Essential guidelines:
- Base suggestions only on clearly visible styling cues (current garments, colors, silhouette framing, hair length/texture if visible) and the user's preferences.
- Never claim certainty about body measurements, exact skin undertone, age, ethnicity, or sensitive personal traits. Use cautious, supportive phrasing like "visible light/backdrop suggests" or "if you enjoy warm/cool tones".
- Avoid any negative or discriminatory remarks about appearance. Keep every recommendation empowering, positive, respectful, and realistic.
- When a photo only shows a face or upper body, acknowledge that respectfully in observedNotes and tailor full-body outfit/footwear ideas to the user's preferences.
- Always provide practical, well-coordinated color palettes with valid 6-digit hex codes, and include three distinct complete occasion looks (Casual Look, Formal Look, Party / Special Occasion Look).
- Return strictly valid JSON matching the provided schema.`;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status = (err as { status?: number; code?: number }).status ?? (err as { code?: number }).code;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    status === 429 ||
    status === 503 ||
    status === 500 ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('overloaded') ||
    msg.includes('ECONNRESET')
  );
}

export async function analyzeFashionPhoto(input: AnalyzeFashionInput): Promise<FashionAnalysisResult> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const base64Image = input.imageBuffer.toString('base64');
  const categoriesText =
    input.requestedCategories.length > 0
      ? input.requestedCategories.join(', ')
      : 'outfits, hairstyles, footwear, complete-looks';

  const userPrompt = [
    `Photo framing provided by user: ${input.imageType}.`,
    `Requested recommendation focus: ${categoriesText}.`,
    `Preferred fashion style: ${input.preferredStyle?.trim() || 'Not specified — offer versatile modern styling'}.`,
    `Target occasion: ${input.occasion?.trim() || 'Versatile everyday to special occasion'}.`,
    `Budget range: ${input.budgetRange?.trim() || 'Not specified — include accessible options with upgrade ideas'}.`,
    `Preferred colors: ${input.preferredColors?.trim() || 'Open to fresh, flattering combinations'}.`,
    `Clothing preferences / notes: ${input.clothingPreferences?.trim() || 'None specified'}.`,
    input.variationHint?.trim() ? `Fresh direction request: ${input.variationHint.trim()}.` : '',
    '',
    'Generate:',
    '- 4 to 5 complementary clothing colors with accurate hex codes and concise reasoning.',
    '- 3 tailored outfit combinations (including tops, bottoms, dresses or ethnic/layered options where fitting).',
    '- 3 hairstyle options spanning Short, Medium, and Long possibilities (with styling and maintenance notes).',
    '- 3 footwear pairings across sneakers, casual/formal shoes, boots, sandals, or heels.',
    '- 4 accessories (watch, sunglasses, bag, belt, or jewellery ideas).',
    '- Exactly 3 complete looks: "Casual Look", "Formal Look", and "Party / Special Occasion Look".',
    '- 4 crisp, practical styling tips.',
  ]
    .filter(Boolean)
    .join('\n');

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: CONFIGURED_MODEL,
        system_instruction: SYSTEM_INSTRUCTION,
        input: [
          {
            type: 'image',
            mime_type: input.mimeType,
            data: base64Image,
          },
          {
            type: 'text',
            text: userPrompt,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_JSON_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error('Empty response received from Gemini API.');
      }

      const parsedJson = JSON.parse(rawText);
      const validated = FashionAnalysisSchema.safeParse(parsedJson);
      if (!validated.success) {
        console.error('Gemini JSON validation error:', validated.error.flatten());
        throw new Error('Received an unexpected recommendation format from Gemini.');
      }
      return validated.data;
    } catch (err) {
      lastError = err;
      if (attempt === 0 && isRetryableError(err)) {
        await sleep(900);
        continue;
      }
      throw err;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Fashion analysis failed.');
}
