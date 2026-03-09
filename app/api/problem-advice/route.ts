import { NextResponse } from 'next/server';
import { generateProblemAdvice } from '@/lib/aiClient';
import type { ProblemStepInput } from '@/lib/aiClient';

export const maxDuration = 25;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const product = typeof body.product === 'string' ? body.product.trim() : '';
    const rawSteps = Array.isArray(body.problemSteps) ? body.problemSteps : [];

    if (!product || rawSteps.length === 0) {
      return NextResponse.json(
        { error: 'Missing product or problemSteps' },
        { status: 400 }
      );
    }

    const problemSteps: ProblemStepInput[] = rawSteps
      .map((s: unknown) => {
        if (!s || typeof s !== 'object') return null;
        const o = s as Record<string, unknown>;
        const stepId = typeof o.stepId === 'string' ? o.stepId : '';
        const title = typeof o.title === 'string' ? o.title : '';
        const category = typeof o.category === 'string' ? o.category : '';
        const notes = typeof o.notes === 'string' ? o.notes : undefined;
        if (!stepId || !title || !category) return null;
        return { stepId, title, category, notes };
      })
      .filter((s: ProblemStepInput | null): s is ProblemStepInput => s !== null);

    if (problemSteps.length === 0) {
      return NextResponse.json(
        { error: 'No valid problem steps' },
        { status: 400 }
      );
    }

    const result = await generateProblemAdvice({ product, problemSteps });
    return NextResponse.json(result);
  } catch (err) {
    console.error('[api/problem-advice]', err);
    return NextResponse.json(
      { error: 'Failed to generate advice' },
      { status: 500 }
    );
  }
}
