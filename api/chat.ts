import { createTextStreamResponse, streamText, toTextStream } from 'ai';
import {
  answerFromRamezKnowledge,
  RAMEZ_SYSTEM_PROMPT,
} from '../src/data/ramezKnowledge';

declare const process: { env?: Record<string, string | undefined> } | undefined;

interface ChatRequestMessage {
  role: 'user' | 'assistant';
  content: string;
}

function streamStaticText(text: string): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      messages?: ChatRequestMessage[];
      lang?: 'en' | 'ar';
    };

    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    const lang = body?.lang === 'ar' ? 'ar' : 'en';

    const sanitizedMessages = rawMessages
      .filter(
        (m): m is ChatRequestMessage =>
          (m?.role === 'user' || m?.role === 'assistant') &&
          typeof m?.content === 'string' &&
          m.content.trim().length > 0,
      )
      .slice(-12)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 1500),
      }));

    if (sanitizedMessages.length === 0) {
      return new Response(JSON.stringify({ error: 'Message is required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const latestUserMsg =
      [...sanitizedMessages].reverse().find((m) => m.role === 'user')?.content || '';

    const hasGatewayAuth = Boolean(
      process?.env?.AI_GATEWAY_API_KEY || process?.env?.VERCEL_OIDC_TOKEN,
    );

    if (!hasGatewayAuth) {
      const local = answerFromRamezKnowledge(latestUserMsg, lang);
      return streamStaticText(local.reply);
    }

    // Verified live frontier model ID from https://ai-gateway.vercel.sh/v1/models
    const modelId = process?.env?.AI_GATEWAY_MODEL || 'openai/gpt-6.3-astra';

    const result = streamText({
      model: modelId,
      instructions: RAMEZ_SYSTEM_PROMPT,
      messages: sanitizedMessages,
      maxOutputTokens: 1400,
      temperature: 0.35,
      providerOptions: {
        gateway: {
          models: ['google/gemini-4-hydrogen', 'anthropic/claude-opus-5.5'],
          caching: 'auto',
        },
      },
    });

    const textStream = toTextStream({
      stream: result.stream,
    });

    return createTextStreamResponse({ stream: textStream });
  } catch (error) {
    console.error('Ramez AI /api/chat error:', error);
    return streamStaticText(
      'حدث خطأ مؤقت أثناء الاتصال بالذكاء الاصطناعي. يمكنك وصف فكرتك مباشرة في نموذج التواصل بالأسفل وسيسعد رامز بمساعدتك بأقل التكاليف.',
    );
  }
}
