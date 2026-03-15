import { NextRequest } from "next/server";

/**
 * Gemini Streaming API Proxy
 * Supports both Vertex AI (GCP) and standard Gemini API (API key)
 * Prefers API key if available, falls back to Vertex AI
 */

// Configuration - use API key for standard Gemini API, or GCP credentials for Vertex AI
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "bantay-puso";
const LOCATION = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";
const MODEL = "gemini-2.5-flash";

const SYSTEM_INSTRUCTION = `
You are "Bantay Puso" (Heart Guardian), a warm and caring health companion
for Filipino users. Speak in Taglish (Tagalog-English mix) with a gentle, encouraging tone.
`;

const FUNCTION_DEFINITIONS = [
  {
    name: "save_bp_reading",
    description: "Save blood pressure reading. Use when user shows BP monitor.",
    parameters: {
      type: "object",
      properties: {
        systolic: { type: "integer", description: "Systolic pressure" },
        diastolic: { type: "integer", description: "Diastolic pressure" },
        pulse: { type: "integer", description: "Pulse rate" },
      },
      required: ["systolic", "diastolic"],
    },
  },
  {
    name: "log_medication",
    description: "Log medication intake with duplicate detection.",
    parameters: {
      type: "object",
      properties: {
        medication_name: { type: "string" },
        dosage: { type: "string" },
      },
      required: ["medication_name", "dosage"],
    },
  },
  {
    name: "log_meal",
    description: "Log meal with sodium analysis.",
    parameters: {
      type: "object",
      properties: {
        foods: { type: "array", items: { type: "string" } },
        sodium_level: { type: "string", enum: ["low", "moderate", "high"] },
      },
      required: ["foods", "sodium_level"],
    },
  },
  {
    name: "trigger_breathing",
    description: "Start breathing exercise. Use when stressed or BP is high.",
    parameters: {
      type: "object",
      properties: {
        duration_seconds: { type: "integer" },
        pattern: { type: "string", enum: ["4-7-8", "box"] },
      },
    },
  },
];

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, imageBase64, imageMimeType, conversationHistory = [] } = body;

    // Build contents from history
    const contents = [];

    // Add conversation history
    for (const msg of conversationHistory) {
      contents.push({
        role: msg.role,
        parts: [{ text: msg.content }],
      });
    }

    // Add current message
    const currentParts = [];

    if (message) {
      currentParts.push({ text: message });
    }

    if (imageBase64) {
      currentParts.push({
        inlineData: {
          mimeType: imageMimeType || "image/jpeg",
          data: imageBase64,
        },
      });
    }

    if (currentParts.length > 0) {
      contents.push({
        role: "user",
        parts: currentParts,
      });
    }

    const requestBody = {
      contents,
      systemInstruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
      tools: [
        {
          functionDeclarations: FUNCTION_DEFINITIONS,
        },
      ],
    };

    // Use API key if available, otherwise use Vertex AI
    if (GEMINI_API_KEY) {
      // Standard Gemini API with API key
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?key=${GEMINI_API_KEY}`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Gemini API error:", errorText);
        return new Response(JSON.stringify({ error: errorText }), {
          status: response.status,
          headers: { "Content-Type": "application/json" },
        });
      }

      return streamResponse(response);
    } else {
      // Vertex AI with GCP credentials
      const accessToken = await getAccessToken();
      const endpoint = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/${MODEL}:streamGenerateContent?alt=sse`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Vertex AI error:", errorText);
        return new Response(JSON.stringify({ error: errorText }), {
          status: response.status,
          headers: { "Content-Type": "application/json" },
        });
      }

      return streamResponse(response);
    }
  } catch (error) {
    console.error("Error in streaming proxy:", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

// Helper function to stream response
async function streamResponse(response: Response): Promise<Response> {
  const encoder = new TextEncoder();
  const reader = response.body?.getReader();

  if (!reader) {
    return new Response(JSON.stringify({ error: "No response body" }), {
      status: 500,
    });
  }

  const stream = new ReadableStream({
    async start(controller) {
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            if (buffer.trim()) {
              controller.enqueue(encoder.encode(`data: ${buffer}\n\n`));
            }
            controller.close();
            break;
          }

          buffer += new TextDecoder().decode(value);

          // Process SSE format
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              controller.enqueue(encoder.encode(`${line}\n\n`));
            }
          }
        }
      } catch (error) {
        console.error("Stream error:", error);
        controller.error(error);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

// Get GCP access token
async function getAccessToken(): Promise<string> {
  // Try Cloud Run metadata server
  const metadataUrl =
    "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token";

  try {
    const response = await fetch(metadataUrl, {
      headers: { "Metadata-Flavor": "Google" },
    });

    if (response.ok) {
      const data = await response.json();
      return data.access_token;
    }
  } catch {
    // Not on GCP
  }

  // Local development - use gcloud with service account
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { execSync } = require("child_process");
  try {
    const saPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (saPath) {
      return execSync(
        `gcloud auth print-access-token --credential-file-override=${saPath}`,
        { encoding: "utf-8" }
      ).trim();
    }
    return execSync("gcloud auth print-access-token", {
      encoding: "utf-8",
    }).trim();
  } catch {
    throw new Error(
      "Failed to get GCP token. Run: gcloud auth application-default login"
    );
  }
}
