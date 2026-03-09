import { NextResponse } from 'next/server';
import { buildBasicChecklist } from '@/lib/staticChecklist';
import { generateAdvancedChecklist } from '@/lib/aiClient';
import type { ChecklistSection } from '@/lib/checklistTypes';

export const maxDuration = 25;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const productQuery = typeof body.productQuery === 'string' ? body.productQuery.trim() : '';
    const brand = typeof body.brand === 'string' ? body.brand.trim() : '';
    const checklistType = body.checklistType === 'advanced' ? 'advanced' : 'basic';

    if (!productQuery || !brand) {
      return NextResponse.json(
        { error: 'Missing productQuery or brand' },
        { status: 400 }
      );
    }

    const basicSections = buildBasicChecklist(brand, productQuery);
    const meta = {
      resolvedProductName: productQuery,
      brand,
    };

    if (checklistType === 'basic') {
      return NextResponse.json({
        basicChecklist: basicSections,
        advancedChecklist: [],
        meta,
        advancedAvailable: true,
      });
    }

    let advancedSections: ChecklistSection[] = [];
    let advancedAvailable = true;

    try {
      advancedSections = await generateAdvancedChecklist({
        productQuery,
        brand,
        basicSections,
      });
    } catch {
      advancedAvailable = false;
    }

    return NextResponse.json({
      basicChecklist: basicSections,
      advancedChecklist: advancedSections,
      meta,
      advancedAvailable,
    });
  } catch (err) {
    console.error('[api/checklist/generate]', err);
    return NextResponse.json(
      { error: 'Failed to generate checklist' },
      { status: 500 }
    );
  }
}
