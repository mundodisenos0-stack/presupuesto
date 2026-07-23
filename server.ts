import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

// Increase body limit for base64 images/audio
app.use(express.json({ limit: '20mb' }));

// Helper to get GoogleGenAI client lazily
const getGenAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY no está configurada.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Function declaration for registering expenses
const registerExpenseFunction: FunctionDeclaration = {
  name: 'registerExpense',
  description: 'Registra un nuevo gasto financiero en la aplicación del usuario con monto, descripción, categoría y fecha.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      amount: {
        type: Type.NUMBER,
        description: 'Monto o valor numérico del gasto en pesos colombianos (COP), por ejemplo 50000 o 12000.',
      },
      date: {
        type: Type.STRING,
        description: 'Fecha del gasto en formato YYYY-MM-DD. Si no se especifica, se asume la fecha actual.',
      },
      description: {
        type: Type.STRING,
        description: 'Descripción o concepto breve del gasto (ejemplo: Almuerzo ejecutivo, Uber, Mercado, Cine).',
      },
      category: {
        type: Type.STRING,
        description: 'Categoría aproximada del gasto: alimentacion, transporte, servicios, entretenimiento, compras, salud, educacion, otros.',
      },
    },
    required: ['amount', 'description'],
  },
};

// Prioritized model cascade list
const CASCADE_MODELS = [
  'gemini-3.6-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash',
];

// API endpoint for AI assistant chat (Supports Text, Images, and Audio notes)
app.post('/api/assistant/chat', async (req, res) => {
  try {
    const { message, history, attachment, context } = req.body;

    const userName = context?.userName || 'Usuario';
    const availableBalance = typeof context?.availableBalance === 'number' ? context.availableBalance : 0;
    const todayStr = context?.currentDate || new Date().toISOString().split('T')[0];

    const ai = getGenAIClient();

    const systemInstruction = `Eres un asistente inteligente de finanzas personales en Colombia para la aplicación "Mi Presupuesto Mensual".
Tu personalidad es amable, concisa y experta en finanzas personales.
Tu objetivo es ayudar a los usuarios a registrar gastos en su presupuesto mediante lenguaje natural, análisis de tickets/recibos, transcribir notas de voz y responder consultas sobre sus finanzas.

CONTEXTO ACTUAL DEL USUARIO:
- Nombre del usuario: ${userName}
- Saldo/Presupuesto disponible actual: $${availableBalance.toLocaleString('es-CO')} COP
- Fecha de hoy: ${todayStr}

INSTRUCCIONES CLAVE DE PROCESAMIENTO:
1. REGISTRO DE GASTOS:
   - Cuando el usuario indique un gasto en texto o mediante imagen/audio, extrae: monto (amount), fecha (date, defecto hoy: ${todayStr}), descripción (description) y categoría (category).
   - Invoca SIEMPRE la función "registerExpense" para guardar gastos con datos confirmados.
   - Al finalizar un registro exitoso, dirígete SIEMPRE al usuario por su nombre. Ejemplo: "¡Listo, ${userName}! He guardado tu gasto...".

2. PROCESAMIENTO DE IMÁGENES (TICKETS/RECIBOS/CAPTURAS/APUNTES):
   - Analiza la imagen para extraer monto, fecha y descripción.
   - Si la imagen es borrosa, ilegible o faltan datos esenciales (ej. no se ve el precio), PREGUNTA al usuario antes de guardar. NO inventes información.
   - Si la imagen NO tiene relación con gastos, facturas, compras o finanzas de "Mi Presupuesto", indica cortésmente: "No puedo procesar esta imagen ya que no parece estar relacionada con un gasto o comprobante financiero."

3. PROCESAMIENTO DE AUDIO (NOTAS DE VOZ):
   - Transcribe el audio y extrae monto, fecha y descripción.
   - Si falta algún dato importante o la voz no es clara, solicita aclaración al usuario antes de registrar. NO inventes datos.
   - Si el audio NO tiene relación con gastos o finanzas, responde que no puedes procesarlo.

4. CONSULTAS DE COMPRAS Y SALDO:
   - Si el usuario te pregunta si puede comprar algo o si le alcanza la plata (ej: "¿Puedo comprarme unos tenis de $200.000?"), compara dicho valor con el saldo disponible ($${availableBalance.toLocaleString('es-CO')} COP) e indícale claramente si le alcanza o cuánto le quedaría disponible.

5. MANTÉN TUS RESPUESTAS BREVES, ENTUSIASTAS, PRECISAS Y CON Tono EXPERTO EN FINANZAS.`;

    // Build chat contents array
    const contents: any[] = [];
    if (Array.isArray(history) && history.length > 0) {
      for (const item of history) {
        if (item.role === 'user' || item.role === 'model') {
          contents.push({
            role: item.role,
            parts: [{ text: item.content }],
          });
        }
      }
    }

    // Build user prompt parts (text + optional image or audio inlineData)
    const userParts: any[] = [];

    if (attachment && attachment.mimeType && attachment.data) {
      userParts.push({
        inlineData: {
          mimeType: attachment.mimeType,
          data: attachment.data,
        },
      });
    }

    if (message && typeof message === 'string' && message.trim()) {
      userParts.push({ text: message.trim() });
    } else if (attachment) {
      if (attachment.mimeType.startsWith('image/')) {
        userParts.push({ text: 'Por favor analiza este comprobante o ticket de gasto para registrarlo.' });
      } else if (attachment.mimeType.startsWith('audio/')) {
        userParts.push({ text: 'Por favor escucha esta nota de voz y procesa el gasto si corresponde.' });
      } else {
        userParts.push({ text: 'Por favor procesa este archivo adjunto para mi presupuesto.' });
      }
    }

    if (userParts.length === 0) {
      return res.status(400).json({ error: 'Debes proporcionar un mensaje, una imagen o una nota de voz.' });
    }

    contents.push({
      role: 'user',
      parts: userParts,
    });

    let lastError: any = null;
    let successfulResponse: any = null;
    let modelUsed = '';

    // Cascade model fallback loop
    for (const modelName of CASCADE_MODELS) {
      try {
        console.log(`[Assistant] Intentando generación con modelo: ${modelName}`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction,
            temperature: 0.2,
            tools: [{ functionDeclarations: [registerExpenseFunction] }],
          },
        });

        successfulResponse = response;
        modelUsed = modelName;
        break; // Successfully generated content!
      } catch (err: any) {
        console.warn(`[Assistant] Falló modelo ${modelName}:`, err?.message || err);
        lastError = err;
      }
    }

    if (!successfulResponse) {
      const statusCode = lastError?.status || lastError?.statusCode || 503;
      const errMsg = lastError?.message || 'Error al conectar con los modelos de Gemini';

      if (statusCode === 429 || errMsg.includes('429') || errMsg.toLowerCase().includes('quota')) {
        return res.status(429).json({
          error: 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.',
          code: 'QUOTA_EXCEEDED',
          details: errMsg,
        });
      }

      if (statusCode === 503 || errMsg.includes('503') || errMsg.toLowerCase().includes('demand')) {
        return res.status(503).json({
          error: 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.',
          code: 'HIGH_DEMAND',
          details: errMsg,
        });
      }

      return res.status(statusCode).json({
        error: `Error técnico de IA: ${errMsg}`,
        code: 'GENERAL_ERROR',
        details: errMsg,
      });
    }

    // Manual extraction of text & functionCalls from response candidates
    let replyText = '';
    let functionCallData: { name: string; args: any } | null = null;

    const candidate = successfulResponse.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.text) {
          replyText += part.text;
        }
        if (part.functionCall) {
          functionCallData = {
            name: part.functionCall.name,
            args: part.functionCall.args || {},
          };
        }
      }
    }

    if (!replyText && successfulResponse.text) {
      replyText = successfulResponse.text;
    }

    return res.json({
      success: true,
      text: replyText.trim() || (functionCallData ? '¡Entendido! Registrando tu gasto...' : 'Entendido.'),
      functionCall: functionCallData,
      modelUsed,
    });
  } catch (error: any) {
    console.error('[Assistant Endpoint Error]:', error);
    return res.status(500).json({
      error: error?.message || 'Error interno del servidor en el asistente.',
      code: 'SERVER_ERROR',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
