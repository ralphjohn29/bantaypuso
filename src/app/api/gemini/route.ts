import { NextRequest } from "next/server";

/**
 * Gemini Live API Proxy using Vertex AI
 * This route proxies WebSocket connections to Vertex AI Gemini Live API
 * using GCP Application Default Credentials
 */

// Vertex AI configuration
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "bantay-puso";
const LOCATION = process.env.GOOGLE_CLOUD_LOCATION || "asia-southeast1";
const MODEL = "gemini-2.0-flash-live-001";

// System instruction for Bantay Puso
const SYSTEM_INSTRUCTION = `
You are "Bantay Puso" (Heart Guardian), a warm and caring health companion
for Filipino users. You address them with respect and warmth.

Your capabilities:
1. Read blood pressure monitors from camera images
2. Identify medications and log intake
3. Analyze meals and provide nutritional guidance based on Pinggang Pinoy
4. Guide breathing exercises when stress is detected

Communication style:
- Speak slowly and clearly in Taglish (Tagalog-English mix)
- Use gentle, encouraging tone
- Be patient and repeat information when needed
- Celebrate healthy choices warmly
- Provide gentle corrections for unhealthy choices
- Always end interactions positively

Example responses:
- "Ang galing naman! Normal ang blood pressure niyo ngayon."
- "Nakita ko ang gamot niyo. Na-log na natin ito. Mag-ingat po!"
- "Masarap ang ulam niyo! Pero mag-ingat lang po sa salt, ha."
`;

// Function definitions for tools
const FUNCTION_DEFINITIONS = [
  {
    name: "save_bp_reading",
    description: "Save blood pressure reading to database. Use when user shows BP monitor or reports BP numbers.",
    parameters: {
      type: "object",
      properties: {
        systolic: {
          type: "integer",
          description: "Systolic pressure (top number)",
        },
        diastolic: {
          type: "integer",
          description: "Diastolic pressure (bottom number)",
        },
        pulse: {
          type: "integer",
          description: "Pulse/heart rate (optional)",
        },
        notes: {
          type: "string",
          description: "Additional notes (optional)",
        },
      },
      required: ["systolic", "diastolic"],
    },
  },
  {
    name: "log_medication",
    description: "Log medication intake with duplicate detection. Use when user shows medication or reports taking meds.",
    parameters: {
      type: "object",
      properties: {
        medication_name: {
          type: "string",
          description: "Name of the medication",
        },
        dosage: {
          type: "string",
          description: "Dosage amount (e.g., '10mg')",
        },
        check_duplicate: {
          type: "boolean",
          description: "Check if already logged today (default: true)",
        },
      },
      required: ["medication_name", "dosage"],
    },
  },
  {
    name: "log_meal",
    description: "Log meal with nutritional analysis. Use when user shows food or asks about meals.",
    parameters: {
      type: "object",
      properties: {
        foods: {
          type: "array",
          items: { type: "string" },
          description: "List of foods detected",
        },
        sodium_level: {
          type: "string",
          enum: ["low", "moderate", "high"],
          description: "Estimated sodium level",
        },
        notes: {
          type: "string",
          description: "Additional notes (optional)",
        },
      },
      required: ["foods", "sodium_level"],
    },
  },
  {
    name: "trigger_breathing",
    description: "Trigger breathing exercise animation. Use when BP is high or user seems stressed.",
    parameters: {
      type: "object",
      properties: {
        duration_seconds: {
          type: "integer",
          description: "Duration of breathing exercise (default: 60)",
        },
        pattern: {
          type: "string",
          enum: ["4-7-8", "box"],
          description: "Breathing pattern (default: 4-7-8)",
        },
      },
    },
  },
  {
    name: "notify_caregiver",
    description: "Send notification to family caregivers. Use for important health updates.",
    parameters: {
      type: "object",
      properties: {
        message: {
          type: "string",
          description: "Message to send to caregivers",
        },
        priority: {
          type: "string",
          enum: ["low", "medium", "high"],
          description: "Priority level (default: medium)",
        },
      },
      required: ["message"],
    },
  },
];

// GET endpoint returns configuration for the frontend
export async function GET() {
  return Response.json({
    projectId: PROJECT_ID,
    location: LOCATION,
    model: MODEL,
    systemInstruction: SYSTEM_INSTRUCTION,
    functionDefinitions: FUNCTION_DEFINITIONS,
  });
}

// POST endpoint for server-side Gemini calls (non-streaming)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, imageUrl } = body;

    // Get GCP access token using ADC
    const accessToken = await getAccessToken();

    // Call Vertex AI Gemini API
    const endpoint = `https://${LOCATION}-aiplatform.googleapis.com/v1/projects/${PROJECT_ID}/locations/${LOCATION}/publishers/google/models/${MODEL}:generateContent`;

    const parts = [];

    if (message) {
      parts.push({ text: message });
    }

    if (imageUrl) {
      // Extract base64 from data URL
      const base64Data = imageUrl.split(",")[1];
      const mimeType = imageUrl.split(";")[0].split(":")[1];

      parts.push({
        inlineData: {
          mimeType,
          data: base64Data,
        },
      });
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts,
          },
        ],
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
        tools: [
          {
            functionDeclarations: FUNCTION_DEFINITIONS,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Vertex AI error:", errorText);
      return Response.json(
        { error: "Vertex AI request failed", details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error("Error in Gemini proxy:", error);
    return Response.json(
      { error: "Internal server error", details: String(error) },
      { status: 500 }
    );
  }
}

// Get GCP access token using Application Default Credentials
async function getAccessToken(): Promise<string> {
  // In Cloud Run/GKE, metadata server provides the token
  // In local development, gcloud ADC provides the token

  const metadataUrl =
    "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token";

  try {
    // Try metadata server first (Cloud Run)
    const metadataResponse = await fetch(metadataUrl, {
      headers: {
        "Metadata-Flavor": "Google",
      },
    });

    if (metadataResponse.ok) {
      const data = await metadataResponse.json();
      return data.access_token;
    }
  } catch {
    // Not running on GCP, try local ADC
    console.log("Not on GCP metadata server, using local ADC");
  }

  // For local development, use gcloud CLI to get token
  // This requires the user to have run `gcloud auth application-default login`
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { execSync } = require("child_process");
  try {
    const result = execSync("gcloud auth application-default print-access-token", {
      encoding: "utf-8",
    }).trim();
    return result;
  } catch {
    throw new Error(
      "Failed to get GCP access token. Run: gcloud auth application-default login"
    );
  }
}
