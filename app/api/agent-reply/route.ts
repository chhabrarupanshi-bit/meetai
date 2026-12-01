import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message, instructions, agentName } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    // Automatically pick an active chat model from your Groq account
    let modelId = "llama-3.1-8b-instant";
    try {
      const modelsRes = await fetch("https://api.groq.com/openai/v1/models", {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (modelsRes.ok) {
        const modelsData = await modelsRes.json();
        const available: string[] = (modelsData.data || []).map(
          (m: any) => m.id
        );
        const preferred = available.find(
          (id) =>
            !id.includes("whisper") &&
            !id.includes("guard") &&
            !id.includes("tts") &&
            (id.includes("llama") || id.includes("qwen") || id.includes("gpt"))
        );
        if (preferred) modelId = preferred;
      }
    } catch {}

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelId,
        messages: [
          {
            role: "system",
            content: `You are ${
              agentName || "Meet AI Agent"
            } in a live voice call. ${
              instructions || "You are a helpful, friendly tutor and assistant."
            } Keep your replies concise (2-3 sentences max) and natural for spoken conversation. Never use markdown symbols like asterisks, hashtags, or bullet points.`,
          },
          {
            role: "user",
            content: message,
          },
        ],
        temperature: 0.7,
        max_tokens: 150,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Groq API Error:", data);
      return NextResponse.json(
        { error: data?.error?.message || "Failed to generate agent reply" },
        { status: 500 }
      );
    }

    const reply = data.choices?.[0]?.message?.content?.trim();
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Agent Reply Error:", error);
    return NextResponse.json(
      { error: "Failed to generate agent reply" },
      { status: 500 }
    );
  }
}