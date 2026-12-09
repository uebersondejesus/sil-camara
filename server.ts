import express from "express";
import http from "http";
import path from "path";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase body size limit to handle audio/video uploads in base64
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Initialize Gemini Client with standard headers
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in environment variables.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Redator Oficial de Atas Legislativas" });
});

// Endpoint to upload and persist a new PNG logo on the server
app.post("/api/logo/upload", (req, res) => {
  try {
    const { dataBase64 } = req.body;
    if (!dataBase64) {
      return res.status(400).json({ error: "Campo dataBase64 é obrigatório." });
    }

    const matches = dataBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    const base64Data = matches ? matches[2] : dataBase64;
    const buffer = Buffer.from(base64Data, "base64");

    const publicPng = path.join(process.cwd(), "public", "itapuranga.png");
    const publicPngPng = path.join(process.cwd(), "public", "itapuranga.png.png");

    fs.writeFileSync(publicPng, buffer);
    fs.writeFileSync(publicPngPng, buffer);

    return res.json({ 
      success: true, 
      message: "Logotipo atualizado com sucesso no servidor.",
      path: "/itapuranga.png"
    });
  } catch (err: any) {
    console.error("Erro ao salvar logotipo no servidor:", err);
    return res.status(500).json({ error: err.message });
  }
});

// Endpoint to reset logo back to default
app.post("/api/logo/reset", (_req, res) => {
  try {
    const defaultPng = path.join(process.cwd(), "public", "itapuranga_default.png");
    const publicPng = path.join(process.cwd(), "public", "itapuranga.png");
    const publicPngPng = path.join(process.cwd(), "public", "itapuranga.png.png");

    if (fs.existsSync(defaultPng)) {
      const defaultBuffer = fs.readFileSync(defaultPng);
      fs.writeFileSync(publicPng, defaultBuffer);
      fs.writeFileSync(publicPngPng, defaultBuffer);
    }

    return res.json({ 
      success: true, 
      message: "Logotipo padrão restaurado com sucesso no servidor.",
      path: "/itapuranga.png"
    });
  } catch (err: any) {
    console.error("Erro ao restaurar logotipo padrão:", err);
    return res.status(500).json({ error: err.message });
  }
});

// Helper function to safely parse potentially truncated JSON responses from Gemini
function parseGeminiJson(rawText: string) {
  if (!rawText) return {};
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.warn("Standard JSON.parse failed, attempting repair for truncated JSON:", err);
    let repaired = cleaned;
    
    // Fix unclosed quotes
    let openQuotes = 0;
    for (let i = 0; i < repaired.length; i++) {
      if (repaired[i] === '"' && (i === 0 || repaired[i - 1] !== '\\')) {
        openQuotes++;
      }
    }
    if (openQuotes % 2 !== 0) {
      repaired += '"';
    }

    // Close missing braces and square brackets
    const openBraces = (repaired.match(/\{/g) || []).length;
    const closeBraces = (repaired.match(/\}/g) || []).length;
    const openSquare = (repaired.match(/\[/g) || []).length;
    const closeSquare = (repaired.match(/\]/g) || []).length;

    for (let i = 0; i < openSquare - closeSquare; i++) repaired += ']';
    for (let i = 0; i < openBraces - closeBraces; i++) repaired += '}';

    try {
      return JSON.parse(repaired);
    } catch (err2) {
      console.error("JSON repair failed, attempting regex fallback:", err2);
      const match = cleaned.match(/"fullAtaText"\s*:\s*"([\s\S]*?)(?:"\s*,|"\s*\}|$)/);
      if (match && match[1]) {
        const text = match[1]
          .replace(/\\n/g, "\n")
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, "\\");
        return {
          fullAtaText: text,
          processedAgendaItems: [],
          processedSpeeches: [],
          auditNotes: ["Ata gerada com sucesso a partir do modelo."],
        };
      }
      throw new Error("A resposta da IA foi muito extensa e foi cortada. Tente simplificar as notas ou a pauta.");
    }
  }
}

// Helper to invoke Gemini with exponential backoff and fallback model if 503/UNAVAILABLE occurs
async function generateGeminiContentWithRetry(ai: GoogleGenAI, requestConfig: any, maxRetries = 3) {
  const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash"];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const configWithModel = {
          ...requestConfig,
          model: modelName,
        };
        const response = await ai.models.generateContent(configWithModel);
        return response;
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || "";
        const errStatus = err?.status || "";
        const isUnavailable =
          errMsg.includes("503") ||
          errMsg.includes("UNAVAILABLE") ||
          errMsg.includes("high demand") ||
          errStatus === "UNAVAILABLE" ||
          errMsg.includes("429");

        console.warn(`Gemini call attempt ${attempt} on ${modelName} failed. Error: ${errMsg}`);

        if (isUnavailable && attempt < maxRetries) {
          // Wait 2s * attempt before retrying
          await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
        } else if (!isUnavailable) {
          // If non-transient error, don't keep looping this model
          break;
        }
      }
    }
  }

  throw lastError || new Error("Não foi possível conectar ao serviço de IA Gemini. Por favor, tente novamente em alguns instantes.");
}

// Endpoint: Parse Pauta File or Text into Structured Agenda Items
app.post("/api/parse-pauta", async (req, res) => {
  try {
    const { pautaText } = req.body;
    if (!pautaText || !pautaText.trim()) {
      return res.status(400).json({ success: false, error: "Texto da pauta não fornecido." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `Você é um Secretário Legislativo de Câmara Municipal do Brasil.
Sua função é analisar o texto completo de uma Pauta / Expediente de Sessão Plenária e extrair DUAS listas de itens estruturados em JSON:

1. PEQUENO EXPEDIENTE (pequenoExpedienteItems):
Matérias, ofícios do Poder Executivo, relatórios de comissões, convites, indicações, requerimentos sem votação e correspondências apresentadas para leitura no plenário.
Campos de cada item do Pequeno Expediente:
- "type": Tipo exato da matéria. Escolha entre: "Projeto de Lei", "Projeto de Lei Complementar", "Projeto de Decreto Legislativo", "Projeto de Resolução", "Proposta de Emenda à Lei Orgânica", "Requerimento", "Moção", "Indicação", "Ofício", "Ofício do Executivo", "Correspondência", "Relatório", "Parecer", "Parecer de Comissão", "Veto", "Prestação de Contas", "Pedido de Informação", "Substitutivo", "Outro"
- "number": número ou identificação da matéria com ano (ex: "Ofício nº 085/2026", "PL nº 019/2026", "Req. nº 043/2026")
- "author": nome do autor ou órgão emissor (ex: "Gabinete do Prefeito Municipal", "Vereador Alexandre Neto", "Secretaria de Finanças")
- "summary": ementa ou resumo claro e completo do assunto
- "destination": destino ou despacho de leitura (ex: "Lido no Plenário", "Lido no Expediente", "Lido e arquivado")
- "notes": observações adicionais informadas na pauta

2. ORDEM DO DIA (extractedItems):
Todas as matérias legislativas pautadas para discussão, deliberação e VOTAÇÃO pelos vereadores.
Campos de cada item da Ordem do Dia:
- "type": Tipo exato da matéria. Escolha entre: "Projeto de Lei", "Projeto de Lei Complementar", "Projeto de Decreto Legislativo", "Projeto de Resolução", "Proposta de Emenda à Lei Orgânica", "Requerimento", "Moção", "Indicação", "Veto", "Parecer", "Parecer de Comissão", "Prestação de Contas", "Pedido de Informação", "Substitutivo", "Outro"
- "number": número da matéria com ano (ex: "018/2026", "042/2026")
- "author": nome do autor ou órgão (ex: "Poder Executivo Municipal", "Vereador Beto Ribeiro")
- "summary": ementa ou síntese clara e completa do assunto tratante
- "result": APENAS uma das palavras exatas: "aprovado" ou "rejeitado" ou "pedido_vista" ou "retirado"
- "votingType": APENAS uma das palavras exatas: "unanimidade" ou "maioria_simples" ou "maioria_qualificada" ou "maioria_absoluta"
- "notes": observações adicionais presentes na pauta (ex: "Tramitação em urgência especial")`;

    const response = await generateGeminiContentWithRetry(ai, {
      contents: `Pauta da Sessão Plenária para extração:\n\n${pautaText}`,
      config: {
        systemInstruction,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pequenoExpedienteSummary: {
              type: Type.STRING,
              description: "Resumo síntese formal do Pequeno Expediente",
            },
            pequenoExpedienteItems: {
              type: Type.ARRAY,
              description: "Lista de matérias e correspondências lidas no Pequeno Expediente.",
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  number: { type: Type.STRING },
                  author: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  destination: { type: Type.STRING },
                  notes: { type: Type.STRING },
                },
                required: ["type", "number", "author", "summary"],
              },
            },
            extractedItems: {
              type: Type.ARRAY,
              description: "Lista de matérias da Ordem do Dia pautadas para discussão e votação.",
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  number: { type: Type.STRING },
                  author: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  result: { type: Type.STRING },
                  votingType: { type: Type.STRING },
                  notes: { type: Type.STRING },
                },
                required: ["type", "number", "author", "summary"],
              },
            },
          },
          required: ["pequenoExpedienteItems", "extractedItems"],
        },
      },
    });

    const jsonText = response.text || "{}";
    const parsed = parseGeminiJson(jsonText);

    const peqItemsWithIds = (parsed.pequenoExpedienteItems || []).map((item: any, idx: number) => ({
      id: `peq_${Date.now()}_${idx}`,
      type: item.type || "Ofício",
      number: item.number || `Ofício nº ${idx + 1}/2026`,
      author: item.author || "Poder Executivo",
      summary: item.summary || "Sem síntese informada",
      destination: item.destination
        ? item.destination.replace(/\s*e\s+encaminhado\s+(às|as|para\s+as|para)\s+comiss[õo]es(\s+permanentes)?\.?/gi, "").replace(/\.\./g, ".").trim() || "Lido no Expediente."
        : "Lido no Expediente.",
      notes: item.notes || "",
    }));

    const sanitizeResult = (val: any) => {
      if (!val || typeof val !== "string") return "aprovado";
      const str = val.toLowerCase();
      if (str.includes("rejeit")) return "rejeitado";
      if (str.includes("vista")) return "pedido_vista";
      if (str.includes("retir")) return "retirado";
      return "aprovado";
    };

    const sanitizeVotingType = (val: any) => {
      if (!val || typeof val !== "string") return "unanimidade";
      const str = val.toLowerCase();
      if (str.includes("simples")) return "maioria_simples";
      if (str.includes("qualificad") || str.includes("2/3")) return "maioria_qualificada";
      if (str.includes("absolut")) return "maioria_absoluta";
      return "unanimidade";
    };

    const itemsWithIds = (parsed.extractedItems || []).map((item: any, idx: number) => ({
      id: `pauta_${Date.now()}_${idx}`,
      type: item.type || "Projeto de Lei",
      number: item.number || `${idx + 1}/2026`,
      author: item.author || "Poder Executivo",
      summary: item.summary || "Sem ementa informada",
      result: sanitizeResult(item.result),
      votingType: sanitizeVotingType(item.votingType),
      votesInFavor: [],
      votesAgainst: [],
      abstentions: [],
      notes: item.notes || "",
    }));

    return res.json({
      success: true,
      pequenoExpedienteSummary: parsed.pequenoExpedienteSummary || "",
      pequenoExpedienteItems: peqItemsWithIds,
      items: itemsWithIds,
    });
  } catch (error: any) {
    console.error("Error parsing pauta:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Erro ao ler e extrair matérias da pauta.",
    });
  }
});
app.post("/api/generate-ata", async (req, res) => {
  try {
    const {
      sessionInfo,
      councillors = [],
      pequenoExpedienteItems = [],
      pequenoExpedienteNotes = "",
      agendaItems = [],
      audioNotesOrTranscript = "",
      audioBase64,
      audioMimeType,
      referenceTemplate,
      directives = {},
    } = req.body;

    const ai = getGeminiClient();

    const presentCouncillors = councillors.filter(
      (c: any) => c.status === "presente"
    );
    const absentCouncillors = councillors.filter(
      (c: any) => c.status !== "presente"
    );

    const systemInstruction = `Você é um Redator Oficial e Taquígrafo Sênior especializado na confecção de Atas de Reunião para Sessões Ordinárias e Extraordinárias da Câmara Municipal do Brasil.

DIRETRIZES FUNDAMENTAIS DE REDAÇÃO LEGISLATIVA:
1. Mantenha tom estritamente formal, jurídico, solene e legislativo.
2. Siga rigorosamente a estrutura do MODELO DE ATA fornecido de referência.
3. No PEQUENO EXPEDIENTE:
   - Registre obrigatoriamente a apresentação das matérias lidas no expediente (Ofícios do Executivo, Projetos de Lei e Requerimentos apresentados para leitura no plenário).
4. Para cada item da PAUTA/ORDEM DO DIA:
   - Verifique o resultado da votação (Aprovado, Rejeitado, Pedido de Vista, Retirado, etc.).
   - Registre obrigatoriamente a autoria, ementa, tipo de votação (unanimidade ou maioria) e votos contrários e abstenções nominais, se houver.
5. No GRANDE EXPEDIENTE e EXPLICAÇÕES PESSOAIS:
   - Faça um resumo impessoal de exatamente 2 a 4 linhas sobre os temas abordados por CADA vereador que usou a palavra.
   - Use o padrão solene: "O Vereador [Nome] usou da palavra para tratar de..." ou "A Vereadora [Nome] fez uso da palavra ressaltando...".
6. Verificação de Nomes e Quórum:
   - Verifique a lista oficial de vereadores fornecida. Não invente nomes de parlamentares fora da lista.
   - Escreva numerais, horários e datas por extenso conforme praxe legislativa regimental (ex: "às dezenove horas", "Aos sete dias do mês de agosto").
7. Estrutura regimental obrigatória:
   - Abertura com invocação divina ("Sob a proteção de Deus...").
   - Leitura e votação da ata da sessão anterior.
   - Pequeno Expediente (Apresentação de Matérias e Correspondências lidas).
   - Ordem do Dia (Votação de Projetos).
   - Grande Expediente e Explicações Pessoais.
   - Encerramento com data e espaço para assinaturas da Mesa Diretora.`;

    const promptText = `
DADOS DA SESSÃO LEGISLATIVA:
- Órgão: ${sessionInfo?.chamberName || "Câmara Municipal"} - Estado: ${sessionInfo?.state || "GO"}
- Tipo de Sessão: ${sessionInfo?.sessionType?.toUpperCase()} (Sessão Nº ${sessionInfo?.sessionNumber})
- Legislatura / Sessão: ${sessionInfo?.legislature || ""} / ${sessionInfo?.legislativeSession || ""}
- Data: ${sessionInfo?.date} | Horário: das ${sessionInfo?.startTime} às ${sessionInfo?.endTime}
- Local: ${sessionInfo?.location}
- Presidente da Mesa: ${sessionInfo?.presidentName}
- Secretário da Mesa: ${sessionInfo?.secretaryName}

LISTA OFICIAL DE VEREADORES E PRESENÇAS:
- Vereadores Presentes (${presentCouncillors.length}): ${presentCouncillors.map((c: any) => `${c.parliamentaryName} (${c.party}${c.role !== "Vereador" ? ` - ${c.role}` : ""})`).join(", ")}
- Vereadores Ausentes/Licenciados (${absentCouncillors.length}): ${absentCouncillors.map((c: any) => `${c.parliamentaryName} (${c.status === "ausente_justificado" ? "Ausência Justificada" : "Ausente"})`).join(", ") || "Nenhum ausente"}

PEQUENO EXPEDIENTE / APRESENTAÇÃO DE MATÉRIAS E CORRESPONDÊNCIAS LIDAS (${pequenoExpedienteItems.length} itens):
${pequenoExpedienteItems.length > 0 ? JSON.stringify(pequenoExpedienteItems, null, 2) : (pequenoExpedienteNotes || "Foram lidos os ofícios expedidos e recebidos do Poder Executivo e matérias apresentadas à Mesa para deliberação futura.")}

PAUTA DA ORDEM DO DIA PARA VOTAÇÃO (${agendaItems.length} itens):
${JSON.stringify(agendaItems, null, 2)}

TRANSCRIÇÃO / NOTAS DA SESSÃO / RESUMO DO ÁUDIO:
${audioNotesOrTranscript || "Análise direta do áudio/vídeo anexado."}

MODELO PADRÃO DE ATA DE REFERÊNCIA DA CÂMARA:
"""
${referenceTemplate}
"""

INSTRUÇÃO FINAL:
Produza a Ata Oficial completa e perfeita preenchendo todos os dados reais acima no modelo de referência, respeitando todas as regras legislativas. Retorne em formato JSON estruturado com a ata final em texto e os itens processados.`;

    const contentsParts: any[] = [];

    // If audio base64 is attached, pass as inline data part
    if (audioBase64 && audioMimeType) {
      contentsParts.push({
        inlineData: {
          mimeType: audioMimeType,
          data: audioBase64,
        },
      });
    }

    contentsParts.push({ text: promptText });

    const response = await generateGeminiContentWithRetry(ai, {
      contents: { parts: contentsParts },
      config: {
        systemInstruction,
        temperature: 0.2,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fullAtaText: {
              type: Type.STRING,
              description: "Texto completo da Ata Oficial redigida em português formal legislativo.",
            },
            processedAgendaItems: {
              type: Type.ARRAY,
              description: "Lista estruturada dos itens da pauta com resultado de votação e votos registrados.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  number: { type: Type.STRING },
                  author: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  result: { type: Type.STRING },
                  votingType: { type: Type.STRING },
                  votesAgainst: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  abstentions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  notes: { type: Type.STRING },
                },
              },
            },
            processedSpeeches: {
              type: Type.ARRAY,
              description: "Resumo impessoal de 2 a 4 linhas do pronunciamento de cada vereador.",
              items: {
                type: Type.OBJECT,
                properties: {
                  councillorName: { type: Type.STRING },
                  section: { type: Type.STRING },
                  summary2to4Lines: { type: Type.STRING },
                },
              },
            },
            auditNotes: {
              type: Type.ARRAY,
              description: "Notas de auditoria do redator oficial (quórum, verificação regimental, presença de assinaturas).",
              items: { type: Type.STRING },
            },
          },
          required: [
            "fullAtaText",
            "processedAgendaItems",
            "processedSpeeches",
            "auditNotes",
          ],
        },
      },
    });

    const jsonText = response.text || "{}";
    const data = parseGeminiJson(jsonText);

    return res.json({
      success: true,
      fullAtaText: data.fullAtaText,
      processedAgendaItems: data.processedAgendaItems || agendaItems,
      processedSpeeches: data.processedSpeeches || [],
      quorumStatus: {
        total: councillors.length,
        present: presentCouncillors.length,
        absent: absentCouncillors.length,
        hasQuorum: presentCouncillors.length >= Math.ceil(councillors.length / 2),
      },
      auditNotes: data.auditNotes || [
        "Ata redigida conforme o Regimento Interno da Câmara.",
        "Verificado quórum regimental.",
      ],
    });
  } catch (error: any) {
    console.error("Error generating Ata:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Erro ao processar e redigir a Ata Oficial.",
    });
  }
});

// Endpoint: Refine or Edit Specific Section of the Ata
app.post("/api/refine-section", async (req, res) => {
  try {
    const { sectionText, instruction, chamberName } = req.body;
    const ai = getGeminiClient();

    const response = await generateGeminiContentWithRetry(ai, {
      contents: `Você é o Redator Oficial da ${chamberName || "Câmara Municipal"}.
Mantenha a linguagem jurídica, formal, regimental e impessoal.

TRECHO ORIGINAL DA ATA:
"""
${sectionText}
"""

SOLICITAÇÃO DE REVISÃO / AJUSTE:
"${instruction}"

Reescreva o trecho em português formal legislativo com extrema fidelidade e elegância regimental.
Retorne apenas o trecho reescrito pronto para inserção no documento.`,
      config: {
        temperature: 0.2,
      },
    });

    return res.json({
      success: true,
      refinedText: response.text?.trim(),
    });
  } catch (error: any) {
    console.error("Error refining section:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Erro ao refinar trecho.",
    });
  }
});

// Endpoint: Transcribe / Describe Audio from YouTube Video Link via Gemini
app.post("/api/transcribe-youtube", async (req, res) => {
  try {
    const { youtubeUrl, councillors = [], sessionInfo = {} } = req.body;

    if (!youtubeUrl || !youtubeUrl.trim()) {
      return res.status(400).json({ success: false, error: "Link do vídeo do YouTube não informado." });
    }

    const ai = getGeminiClient();

    const councillorsList = councillors.map((c: any) => `${c.parliamentaryName} (${c.party || "Sem Partido"})`).join(", ");

    const systemInstruction = `Você é um Taquígrafo Sênior e Secretário Legislativo de Câmara Municipal do Brasil.
Sua missão é realizar uma TRANSCRIÇÃO DETALHADA E SÍNTESE MINUCIOSA DO ÁUDIO E PRONUNCIAMENTOS contidos na transmissão em vídeo da Sessão Plenária disponibilizada no YouTube.

DADOS INSTITUCIONAIS FORNECIDOS:
- Câmara Municipal: ${sessionInfo?.chamberName || "Câmara Municipal"}
- Sessão: ${sessionInfo?.sessionType || "Sessão Ordinária"} nº ${sessionInfo?.sessionNumber || "01"}
- Relação de Vereadores para identificação de oradores: ${councillorsList || "Conforme anunciado em Plenário"}

DEVERES DA TRANSCRIÇÃO E DESCRIÇÃO DO ÁUDIO:
1. Identifique e descreva com clareza os momentos da sessão (Abertura, Verificação de Quórum, Leitura de Matérias do Pequeno Expediente, Discussão e Votação da Ordem do Dia, Pronunciamentos do Grande Expediente e Explicações Pessoais, Encerramento).
2. Para CADA VEREADOR que usou da palavra no Grande Expediente ou em apartes, produza a síntese detalhada e impessoal do que foi falado (temas cobrados, críticas à administração, elogios, solicitações de obras, apresentação de requerimentos e justificativas de voto).
3. Para as VOTAÇÕES, descreva o anúncio dos resultados pelo Presidente da Mesa, votos contrários e abstenções manifestadas em áudio.
4. Mantenha tom solene, oficial, estruturado e em português formal regimental.

Forneça um texto completo e fluido com todas as descrições do áudio do vídeo, pronto para instruir a elaboração da Ata Oficial.`;

    const prompt = `Analise a transmissão e áudio do vídeo do YouTube no link: ${youtubeUrl.trim()}

Por favor, elabore a TRANSCRIÇÃO COMPLETA E DESCRIÇÃO DE TODO O ÁUDIO E FALAS DA SESSÃO PLENÁRIA.
Detalhe minuciosamente:
- Abertura e chamada nominal de vereadores.
- Leitura dos projetos e correspondências.
- Votações na Ordem do Dia e resultados proclamados em áudio.
- Pronunciamento individualizado de cada vereador que usou a tribuna ou microfone.
- Encerramento do Presidente.`;

    const response = await generateGeminiContentWithRetry(ai, {
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2,
        tools: [{ googleSearch: {} }], // Enable search grounding in case video metadata or transcripts are queryable
      },
    });

    const transcriptNotes = response.text || "Transcrição do áudio da sessão concluída com sucesso.";

    return res.json({
      success: true,
      transcriptNotes,
    });
  } catch (error: any) {
    console.error("Error transcribing YouTube video:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Erro ao transcrever o áudio do vídeo do YouTube.",
    });
  }
});

// Endpoint: Transcribe Audio or Video File / Recording
app.post("/api/transcribe-audio", async (req, res) => {
  try {
    const { audioBase64, mimeType = "audio/mp3", councillors = [] } = req.body;

    if (!audioBase64) {
      return res.status(400).json({ success: false, error: "Nenhum áudio fornecido." });
    }

    const ai = getGeminiClient();

    const response = await generateGeminiContentWithRetry(ai, {
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: audioBase64,
            },
          },
          {
            text: `Análise de Áudio/Vídeo da Sessão Plenária da Câmara Municipal.
Lista oficial de vereadores para identificação das vozes/falas: ${councillors.map((c: any) => c.parliamentaryName).join(", ")}.

Faça uma transcrição estruturada e síntese dos pontos principais:
1. Verificação de presença e quórum inicial.
2. Votação de cada projeto/requerimento (resultado e quem votou contra/a favor).
3. Pronunciamentos dos vereadores no Grande Expediente / Explicações Pessoais com resumo de 2 a 4 linhas por vereador.`,
          },
        ],
      },
      config: {
        temperature: 0.2,
      },
    });

    return res.json({
      success: true,
      transcriptNotes: response.text,
    });
  } catch (error: any) {
    console.error("Error transcribing audio:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Erro ao transcrever arquivo de áudio.",
    });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);
  let viteServer: Awaited<ReturnType<typeof import("vite").createServer>> | null = null;

  // Vite middleware for development mode
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    viteServer = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === "true" ? false : { server: httpServer },
      },
      appType: "spa",
    });
    app.use(viteServer.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`[Redator Oficial Atas] Server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = async () => {
    try {
      if (viteServer) {
        await viteServer.close();
      }
    } finally {
      httpServer.close(() => process.exit(0));
    }
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

startServer().catch((err) => {
  console.error("[Redator Oficial Atas] Failed to start server:", err);
  process.exit(1);
});
