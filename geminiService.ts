
import { GoogleGenAI } from "@google/genai";
import { NeonTarget } from "../types";

const MODEL_NAME = 'gemini-2.5-flash-image';

export class GeminiService {
  async generateLivery(
    referenceBase64: string | null,
    uvMapBase64: string,
    promptDetails: string,
    material: string,
    neonIntensity: number = 0,
    neonEnabled: boolean = false,
    neonColor: string = '#ffffff',
    neonTarget: NeonTarget = 'accents',
    maskBase64: string | null = null
  ): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const uvPart = {
      inlineData: {
        mimeType: 'image/png',
        data: uvMapBase64.split(',')[1],
      },
    };

    const referencePart = referenceBase64 ? {
      inlineData: {
        mimeType: 'image/png',
        data: referenceBase64.split(',')[1],
      },
    } : null;

    const maskPart = maskBase64 ? {
      inlineData: {
        mimeType: 'image/png',
        data: maskBase64.split(',')[1],
      },
    } : null;

    let targetDescription = "";
    switch(neonTarget) {
      case 'outlines': targetDescription = "EXCLUSIVELY apply glow to the STROKES and OUTLINES of the graphic elements, creating a laser-etched effect."; break;
      case 'accents': targetDescription = "Apply glow to all graphic elements that utilize the ACCENT color."; break;
      case 'decals': targetDescription = "Focus the glow strictly on TEXT, SPONSOR LOGOS, and SMALL DECALS."; break;
      case 'full_flood': targetDescription = "Apply a massive emissive glow to the ENTIRE graphic set for a hyper-luminous look."; break;
    }

    const neonInstruction = neonEnabled 
      ? `EMISSIVE LIGHTING ENGINE ACTIVE: 
         - Glow Color: ${neonColor}.
         - Target Area: ${targetDescription}
         - Intensity Level: ${neonIntensity}%. 
         - Quality: Ensure a realistic 2D bloom effect that illuminates surrounding flat colors slightly while maintaining sharp graphic edges.`
      : "NO NEON EFFECTS: Pure reflective or matte surface only.";

    const maskInstruction = maskBase64 
      ? `\nCRITICAL MASKING PROTOCOL: 
         I have provided a MASK image synchronized with the UV Layout.
         - RED ZONES (#FF0000) in the mask: These are EXCLUSION zones. Do NOT apply any colors, logos, or textures here. Keep these areas PURE BLACK (#000000).
         - GREEN ZONES (#00FF00) in the mask: These are PRIORITY zones. Concentrated high-detail graphics, main character art, or primary sponsor logos MUST be placed within these areas for maximum visibility.`
      : "";

    const basePrompt = `
      ROLE: SUPREME TECHNICAL UV BAKE ENGINE.
      
      CRITICAL OPERATIONAL DIRECTIVE: 
      You are not just drawing an image; you are projecting a complex texture onto a technical 2D UV layout. 
      The provided image is a UV TEMPLATE. The white wireframe lines define "ISLANDS" which are the only areas that should receive pigment.

      1. ABSOLUTE GEOMETRIC CONTAINMENT:
         - Identify every individual white-wireframe island. 
         - The "GUTTERS" (black space between islands) MUST remain 100% PURE BLACK (#000000). 
         - Do not allow any part of the "Style Directive" to bleed, leak, or ghost into the black background. 
         - The texture must be CLIPPED perfectly to the outer boundaries of the wireframe islands.

      2. BILATERAL SYMMETRY PROTOCOL (MANDATORY):
         - Identify the Left-Side Body and Right-Side Body islands.
         - You MUST apply the EXACT SAME texture content to both sides.
         - The Right Side island MUST be a mathematical mirror reflection of the Left Side island. 
         - Color gradients, decal stacks, and character placement must be perfectly symmetrical across the vehicle's longitudinal axis.

      3. SPATIAL RE-ORIENTATION & ROOF-ALIGNMENT:
         - Align all text, faces, and graphics so their vertical "UP" points toward the vehicle roof.
         - NEVER generate inverted or sideways text relative to the vehicle's final 3D form.

      4. BAKE QUALITY & CLEANSE:
         - Output a CLEAN 2D TEXTURE. 
         - REMOVE all wireframe lines, mesh vertices, and technical text labels from the final result.
         - Use the "Style Directive" below but prioritize the "Containment" and "Symmetry" rules above.
      ${maskInstruction}
      
      TECHNICAL SPECS:
      - Finish: ${material.toUpperCase()}.
      - Neon Engine: ${neonInstruction}
      
      STYLE DIRECTIVE (APPLY WITHIN ISLANDS ONLY):
      ${promptDetails}
    `;

    const parts: any[] = [{ text: basePrompt }, uvPart];
    if (maskPart) {
      parts.push({ text: "Technical Mask (Red=Exclude, Green=Prioritize):" });
      parts.push(maskPart);
    }
    if (referencePart) {
      parts.push({ text: "Visual Style Reference (Apply this aesthetic symmetrically to the UV islands):" });
      parts.push(referencePart);
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      let imageUrl = '';
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (!imageUrl) throw new Error("Synthesis failed: Empty buffer returned.");
      return imageUrl;
    } catch (error: any) {
      throw error;
    }
  }

  async generatePureImage(prompt: string, referenceBase64: string | null = null): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const basePrompt = `
      GENERATE A HIGH-QUALITY VISUAL STYLE REFERENCE.
      Style Directive: ${prompt}
      ${referenceBase64 ? "Maintain the core aesthetic essence and compositional language of the provided reference image while strictly adhering to the user's specific directive." : ""}
      Ensure professional digital art quality, sharp details, and high-impact aesthetics suitable for automotive racing livery inspiration.
    `;

    const parts: any[] = [{ text: basePrompt }];

    if (referenceBase64) {
      parts.push({
        inlineData: {
          mimeType: 'image/png',
          data: referenceBase64.split(',')[1],
        },
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });

      let imageUrl = '';
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (!imageUrl) throw new Error("Generation failed.");
      return imageUrl;
    } catch (error: any) {
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
