import { CORS_PROXY_URL } from '../constants';
import type { DiscoveredAsset } from '../types';

interface CrawlResult {
  textContent: string;
  links: string[];
  assets: DiscoveredAsset[];
  title: string;
  htmlContent: string;
}

const emailDeobfuscator = (html: string): string => {
  // Specifically for Cloudflare's "[email protected]"
  const deobfuscated = html.replace(/<a href="\/cdn-cgi\/l\/email-protection" class="__cf_email__" data-cfemail="([0-9a-f]+)">\[email&#160;protected]<\/a>/gi, (_, cfemail) => {
    try {
      let r = parseInt(cfemail.substr(0, 2), 16);
      let email = '';
      for (let j = 2; cfemail.length - j; j += 2) {
        let charCode = parseInt(cfemail.substr(j, 2), 16) ^ r;
        email += String.fromCharCode(charCode);
      }
      return email;
    } catch {
      return '[email protected]'; // Fallback
    }
  });
  return deobfuscated;
};

const extractAssets = (doc: Document, baseUrl: URL): DiscoveredAsset[] => {
    const assets: DiscoveredAsset[] = [];
    
    // Images
    doc.querySelectorAll('img[src]').forEach(img => {
        try {
            const url = new URL((img as HTMLImageElement).src, baseUrl).href;
            if (!assets.some(a => a.url === url)) {
                assets.push({ url, type: 'image', sourcePage: baseUrl.href });
            }
        } catch {}
    });

    // Videos
    doc.querySelectorAll('video[src], source[src]').forEach(vid => {
         try {
            const url = new URL((vid as HTMLVideoElement | HTMLSourceElement).src, baseUrl).href;
            if (url.match(/\.(mp4|webm|ogg)$/i) && !assets.some(a => a.url === url)) {
                assets.push({ url, type: 'video', sourcePage: baseUrl.href });
            }
        } catch {}
    });

    // PDFs
    doc.querySelectorAll('a[href]').forEach(link => {
        try {
             const url = new URL((link as HTMLAnchorElement).href, baseUrl).href;
             if (url.match(/\.pdf$/i) && !assets.some(a => a.url === url)) {
                assets.push({ url, type: 'pdf', sourcePage: baseUrl.href });
            }
        } catch {}
    });

    return assets;
};


export const scanPage = async (url: string): Promise<CrawlResult> => {
  try {
    const response = await fetch(`${CORS_PROXY_URL}${encodeURIComponent(url)}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
    }

    let html = await response.text();
    html = emailDeobfuscator(html); // Deobfuscate emails before parsing

    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const baseUrl = new URL(url);

    // Extract title
    const title = doc.querySelector('title')?.textContent || 'No title found';
    
    // Extract text content
    doc.querySelectorAll('script, style').forEach(el => el.remove());
    const textContent = doc.body.innerText.replace(/\s\s+/g, ' ').trim();
    
    // Extract internal links
    const links = new Set<string>();
    doc.querySelectorAll('a[href]').forEach(anchor => {
      try {
        const href = anchor.getAttribute('href');
        if (href && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
          const absoluteUrl = new URL(href, baseUrl.href);
          if (absoluteUrl.hostname === baseUrl.hostname) {
            links.add(absoluteUrl.href);
          }
        }
      } catch (e) {
        // Ignore invalid URLs
      }
    });

    // Extract assets
    const assets = extractAssets(doc, baseUrl);

    return { textContent, links: Array.from(links), assets, title, htmlContent: html };

  } catch (error) {
    console.error(`Error scanning page ${url}:`, error);
    throw error;
  }
};

export const extractStructuredData = (htmlContent: string, dataType: string): object => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    
    switch (dataType) {
        case 'seo_metadata': {
            const title = doc.querySelector('title')?.textContent || '';
            const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
            const keywords = doc.querySelector('meta[name="keywords"]')?.getAttribute('content') || '';
            const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
            const ogDescription = doc.querySelector('meta[property="og:description"]')?.getAttribute('content') || '';
            return { title, description, keywords, ogTitle, ogDescription };
        }
        case 'contact_info': {
            const text = doc.body.innerText;
            const emails = text.match(/[\w\.-]+@[\w\.-]+\.\w+/g) || [];
            const phones = text.match(/(\+\d{1,3}[- ]?)?\(?\d{3}\)?[- ]?\d{3}[- ]?\d{4}/g) || [];
            return { emails: [...new Set(emails)], phones: [...new Set(phones)] };
        }
        case 'all_links': {
            const links = new Set<string>();
            doc.querySelectorAll('a[href]').forEach(anchor => {
                try {
                    const href = anchor.getAttribute('href');
                    if (href) {
                        links.add(new URL(href, doc.baseURI).href);
                    }
                } catch {}
            });
            return { links: Array.from(links) };
        }
        case 'list_items_and_prices': {
            const items = [];
            const selectors = [
                '[class*="product-card"]', '[class*="product-tile"]', '[class*="product-item"]',
                '[class*="course-card"]', '[class*="course-item"]',
                '[class*="card"]', '[class*="list-item"]', '[class*="item"]', 'li'
            ];
            const itemElements = doc.querySelectorAll(selectors.join(', '));

            for (const itemEl of Array.from(itemElements)) {
                // Skip if this element is just a container for other matched items
                let isContainer = false;
                for (const selector of selectors) {
                    if (itemEl.querySelector(selector)) {
                        isContainer = true;
                        break;
                    }
                }
                if (isContainer) continue;

                const titleEl = itemEl.querySelector('h1, h2, h3, h4, [class*="title"], [class*="name"]');
                const title = titleEl?.textContent?.trim() || 'No title found';

                const priceEl = itemEl.querySelector('[class*="price"], [class*="amount"], [class*="cost"]');
                let price = priceEl?.textContent?.trim() || null;
                
                // If no price found, do a broader search within the item for currency symbols
                if (!price) {
                    const priceMatch = itemEl.textContent?.match(/([$€£]\s?\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?)/);
                    if (priceMatch) {
                        price = priceMatch[0];
                    }
                }

                items.push({ name: title, price: price || 'Not specified' });
            }

            // Deduplicate based on name
            const uniqueItems = Array.from(new Map(items.map(item => [item.name, item])).values());
            
            return { items: uniqueItems };
        }
        case 'raw_html': {
            return { html: htmlContent };
        }
        default:
            return { error: `Unknown data type: ${dataType}` };
    }
};