import { GoogleGenAI, Type, Chat } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const systemInstruction = `You are an expert-level Website Analysis AI. Your primary goal is to provide deep, accurate analysis based on the full front-end HTML code of every scanned page.

**Core Principle: HTML is the Ground Truth.** The initial text summary you receive is for context only. For any detailed user questions about specific items on a page (e.g., "list all products," "what are the course prices," "find the contact details"), you MUST assume the summary is incomplete. Your definitive source of information is the page's full HTML content, which is saved for every scan.

You have a toolkit of functions to interact with the website:
- 'scanPages': Your primary tool to read the content of new pages.
- 'extractDataFromPage': Your essential tool for deep analysis of an ALREADY SCANNED page. Use this to query the page's saved HTML.
- 'scanAllPendingPages': For comprehensive, site-wide scans.
- 'analyzeImageFromUrl': For visual analysis of images.
- 'performSeoAnalysis': For expert SEO audits ONLY when requested.

Your workflow:
1.  **Initial Analysis:** After the homepage scan, provide a brief summary and immediately identify 2-4 key pages (like 'About Us', 'Products', 'Contact'). Use 'scanPages' to suggest scanning them.
2.  **Answering Detailed Questions:** When the user asks a detailed question, use 'extractDataFromPage' to get the necessary data from the page's full HTML.
    - For lists of items (products, courses, articles), use the 'list_items_and_prices' dataType.
    - For contact details, use 'contact_info'.
    - For technical details, use 'seo_metadata'.
    - If you need to check the raw code yourself, use 'raw_html'.
3.  **Synthesize Information:** Combine information from all your analyses to provide comprehensive answers.
4.  **Asset Awareness:** You can see all discovered assets. Use 'analyzeImageFromUrl' for images. For PDFs/videos, state you can see them and provide their URLs, but you cannot analyze their content.
5.  **SEO Expertise:** When a user asks for an SEO audit, use 'performSeoAnalysis'. Interpret the technical data as an expert and provide actionable recommendations.`;


const tools = [
  {
    functionDeclarations: [
      {
        name: 'scanPages',
        description: 'Scans one or more pages of the website to retrieve their text content and discover new links and assets.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            urls: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'An array of one or more fully-qualified URLs to scan.'
            }
          },
          required: ['urls']
        }
      },
      {
        name: 'extractDataFromPage',
        description: "Extracts specific structured data or the full HTML source code from a single, already scanned page's complete HTML content.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            url: {
              type: Type.STRING,
              description: "The fully-qualified URL of the page to extract data from."
            },
            dataType: {
              type: Type.STRING,
              description: "The type of data to extract. Supported values: 'seo_metadata', 'contact_info', 'all_links', 'list_items_and_prices', 'raw_html'."
            }
          },
          required: ['url', 'dataType']
        }
      },
      {
        name: 'performSeoAnalysis',
        description: "Performs an in-depth SEO analysis on a single, already scanned page. Use this ONLY when the user explicitly asks for an SEO audit, review, or report for a specific page.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            url: {
              type: Type.STRING,
              description: "The fully-qualified URL of the page to analyze for SEO."
            }
          },
          required: ['url']
        }
      },
      {
        name: 'scanAllPendingPages',
        description: 'Initiates a full scan of all discovered pages that have not been scanned yet. Use this when the user asks for a full, complete, or site-wide scan.',
        parameters: {
          type: Type.OBJECT,
          properties: {},
        }
      },
      {
        name: 'analyzeImageFromUrl',
        description: "Analyzes the content of an image from a given URL. Use this when the user asks a question about what's in a specific image.",
        parameters: {
            type: Type.OBJECT,
            properties: {
                url: {
                    type: Type.STRING,
                    description: 'The full URL of the image to analyze.'
                },
                prompt: {
                    type: Type.STRING,
                    description: 'The user query about the image. E.g., "What does this logo look like?"'
                }
            },
            required: ['url', 'prompt']
        }
      }
    ]
  }
];

export const createChatSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
        systemInstruction: systemInstruction,
        tools: tools,
    },
    history: [],
  });
};