import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const baseFields = {
  title: z.string(),
  h1: z.string(),
  primaryKeyword: z.string(),
  description: z.string(),
  directAnswer: z.string(),
  keyTakeaways: z.array(z.string()).min(3).max(5),
  intent: z.enum(['informational', 'reference', 'comparison', 'how-to', 'definition']),
  relatedSlugs: z.array(z.string()).min(3).max(5),
  faqs: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    )
    .min(2),
  diagramType: z.string(),
  updatedAt: z.string().default('2026-12-01'),
};

const algorithms = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/algorithms' }),
  schema: z.object({
    ...baseFields,
    scaleFactors: z.string(),
    preservesOriginalPalette: z.boolean(),
    introducesNewColors: z.boolean(),
    complexity: z.string(),
    bestFor: z.string(),
    avoidFor: z.string(),
    toolAlgoParam: z.enum(['nearest', 'scale2x', 'scale3x', 'eagle']).optional(),
  }),
});

const resolutions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/resolutions' }),
  schema: z.object({
    ...baseFields,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    aspectRatio: z.string(),
    category: z.enum(['sprite', 'tile', 'portrait', 'viewport']),
    defaultScale: z.number().int().min(2).max(16),
    tileBreakdown: z.string(),
    typicalUseCase: z.string(),
  }),
});

const glossary = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/glossary' }),
  schema: z.object({
    ...baseFields,
    term: z.string(),
    shortDefinition: z.string(),
    category: z.enum(['scaling', 'color', 'rendering', 'assets', 'compression']),
    formulaOrRule: z.string().optional(),
  }),
});

const formats = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/formats' }),
  schema: z.object({
    ...baseFields,
    extension: z.string(),
    compressionType: z.enum(['lossless', 'lossy', 'uncompressed', 'hybrid']),
    supportsAlpha: z.string(),
    maxColors: z.string(),
    recommendedForPixelArt: z.boolean(),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    ...baseFields,
    difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
    estimatedReadTime: z.string(),
    stepsSummary: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(),
        })
      )
      .min(3),
  }),
});

export const collections = {
  algorithms,
  resolutions,
  glossary,
  formats,
  guides,
};
