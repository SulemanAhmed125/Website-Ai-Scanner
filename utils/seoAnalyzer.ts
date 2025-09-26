import type { SeoAnalysisResult } from '../types';

export const analyzeSeo = (htmlContent: string): SeoAnalysisResult => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');

    // Title
    const titleEl = doc.querySelector('title');
    const titleText = titleEl?.textContent || '';
    const titleLength = titleText.length;
    let titleStatus: SeoAnalysisResult['title']['status'] = 'ok';
    if (titleLength === 0) titleStatus = 'missing';
    else if (titleLength < 30) titleStatus = 'short';
    else if (titleLength > 65) titleStatus = 'long';

    // Meta Description
    const descEl = doc.querySelector('meta[name="description"]');
    const descText = descEl?.getAttribute('content') || '';
    const descLength = descText.length;
    let descStatus: SeoAnalysisResult['description']['status'] = 'ok';
    if (descLength === 0) descStatus = 'missing';
    else if (descLength < 70) descStatus = 'short';
    else if (descLength > 160) descStatus = 'long';

    // H1
    const h1s = doc.querySelectorAll('h1');
    const h1Count = h1s.length;
    let h1Status: SeoAnalysisResult['h1']['status'] = 'ok';
    if (h1Count === 0) h1Status = 'missing';
    else if (h1Count > 1) h1Status = 'multiple';

    // Other Headings
    const headings = {
        h2: doc.querySelectorAll('h2').length,
        h3: doc.querySelectorAll('h3').length,
        h4: doc.querySelectorAll('h4').length,
        h5: doc.querySelectorAll('h5').length,
        h6: doc.querySelectorAll('h6').length,
    };

    // Images
    const images = doc.querySelectorAll('img');
    const totalImages = images.length;
    let missingAlt = 0;
    images.forEach(img => {
        const alt = img.getAttribute('alt');
        if (alt === null || alt.trim() === '') {
            missingAlt++;
        }
    });
    const imageStatus: SeoAnalysisResult['images']['status'] = missingAlt > 0 ? 'issues' : 'ok';

    // Viewport for Mobile Friendliness
    const viewportPresent = doc.querySelector('meta[name="viewport"]') !== null;

    // Word Count
    const wordCount = doc.body?.innerText.trim().split(/\s+/).filter(Boolean).length || 0;

    // Structured Data (Schema)
    const structuredDataPresent = doc.querySelector('script[type="application/ld+json"]') !== null;

    return {
        title: { text: titleText, length: titleLength, status: titleStatus },
        description: { text: descText, length: descLength, status: descStatus },
        h1: { count: h1Count, texts: Array.from(h1s).map(h => h.textContent || ''), status: h1Status },
        headings,
        images: { total: totalImages, missingAlt, status: imageStatus },
        viewport: { present: viewportPresent, status: viewportPresent ? 'ok' : 'missing' },
        wordCount,
        structuredData: { present: structuredDataPresent, status: structuredDataPresent ? 'ok' : 'missing' },
    };
};
