import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GradeLevel, WorksheetData, VocabularyItem, MultipleChoiceQuestion, ShortAnswerQuestion } from "../types";

const getSchema = (): Schema => {
  return {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: "Judul lembar kerja yang menarik" },
      gradeLevel: { type: Type.STRING, description: "Tingkat kelas yang ditargetkan" },
      readingPassage: { type: Type.STRING, description: "Teks bacaan materi utama, informatif dan sesuai level (sekitar 300-500 kata)" },
      summaryPoints: {
        type: Type.ARRAY,
        description: "3-4 poin ringkasan utama dari bacaan",
        items: { type: Type.STRING }
      },
      vocabulary: {
        type: Type.ARRAY,
        description: "5 kata sulit atau istilah penting dari bacaan",
        items: {
          type: Type.OBJECT,
          properties: {
            term: { type: Type.STRING },
            partOfSpeech: { type: Type.STRING, description: "Jenis kata (misal: Noun/Kata Benda)" },
            definition: { type: Type.STRING, description: "Definisi sederhana" },
            exampleSentence: { type: Type.STRING, description: "Contoh kalimat menggunakan kata tersebut" }
          },
          required: ["term", "partOfSpeech", "definition", "exampleSentence"]
        }
      },
      multipleChoice: {
        type: Type.ARRAY,
        description: "3-5 pertanyaan pilihan ganda",
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "4 pilihan jawaban"
            },
            correctAnswerIndex: { type: Type.INTEGER, description: "Index jawaban benar (0-3)" }
          },
          required: ["question", "options", "correctAnswerIndex"]
        }
      },
      shortAnswer: {
        type: Type.ARRAY,
        description: "3 pertanyaan esai singkat / open-ended",
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            sampleAnswer: { type: Type.STRING, description: "Contoh jawaban yang diharapkan" }
          },
          required: ["question", "sampleAnswer"]
        }
      },
      thinkPairShareQuestion: {
        type: Type.STRING,
        description: "Satu pertanyaan reflektif mendalam yang menghubungkan materi dengan pengalaman siswa untuk aktivitas diskusi berpasangan."
      },
      thinkPairShareAnswerKey: {
        type: Type.STRING,
        description: "Jawaban ideal atau poin-poin diskusi penting yang diharapkan guru dari siswa untuk pertanyaan Pikir Pasang Bagikan."
      },
      drawAndExplainPrompts: {
        type: Type.ARRAY,
        description: "3 konsep visual atau adegan dari bacaan yang bisa digambar oleh siswa.",
        items: { 
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING, description: "Deskripsi adegan untuk digambar" }
          },
          required: ["prompt"]
        }
      }
    },
    required: ["title", "gradeLevel", "readingPassage", "summaryPoints", "vocabulary", "multipleChoice", "shortAnswer", "thinkPairShareQuestion", "thinkPairShareAnswerKey", "drawAndExplainPrompts"]
  };
};

export const generateWorksheet = async (
  topic: string,
  grade: GradeLevel,
  apiKey: string
): Promise<WorksheetData> => {
  
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Bertindaklah sebagai guru ahli kurikulum Indonesia dan Pakar Pedagogi.
    Buatlah materi ajar dan lembar kerja (Worksheet) lengkap untuk topik berikut: "${topic}".
    
    PENTING - PENYESUAIAN TINGKAT KELAS:
    Target Audience: ${grade}.
    Anda WAJIB menyesuaikan kompleksitas bahasa, kedalaman materi, dan jenis soal dengan tingkat kelas ini.
    - Untuk TK/SD Rendah (Kelas 1-3): Gunakan kalimat pendek, kosa kata sederhana, nada ceria, dan konsep konkret.
    - Untuk SD Tinggi (Kelas 4-6): Gunakan kalimat majemuk, mulai perkenalkan istilah teknis, dan konsep yang lebih terstruktur.
    - Untuk SMP/SMA: Gunakan bahasa akademis, analisis kritis, dan materi yang mendalam.
    
    Bahasa: Indonesia.
    
    Struktur Lembar Kerja:
    1. Materi Bacaan & Ringkasan (Panjang teks sesuaikan dengan rentang perhatian siswa ${grade})
    2. Kosakata (Definisi yang mudah dipahami siswa ${grade})
    3. Pilihan Ganda (Kesulitan opsi pengecoh sesuaikan level)
    4. Isian Singkat (Pertanyaan pemahaman)
    5. Aktivitas "Pikir Pasang Bagikan" (Refleksi)
    6. Aktivitas "Gambar dan Jelaskan" (Visualisasi konsep)
    
    Output harus dalam format JSON yang valid.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: getSchema(),
        systemInstruction: "Kamu adalah asisten pendidikan AI profesional. Prioritas utamamu adalah menghasilkan konten pendidikan yang akurat, menarik, dan SANGAT SESUAI dengan tingkat perkembangan kognitif siswa yang diminta.",
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI");
    }

    return JSON.parse(text) as WorksheetData;

  } catch (error) {
    console.error("Error generating worksheet:", error);
    throw error;
  }
};

// --- Single Item Generators ---

export const generateSingleVocab = async (passage: string, apiKey: string): Promise<VocabularyItem> => {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on this text: "${passage.substring(0, 1000)}...", generate 1 vocabulary item (term, partOfSpeech, definition, exampleSentence). Language: Indonesia.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          partOfSpeech: { type: Type.STRING },
          definition: { type: Type.STRING },
          exampleSentence: { type: Type.STRING }
        },
        required: ["term", "partOfSpeech", "definition", "exampleSentence"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const generateSingleMCQ = async (passage: string, apiKey: string): Promise<MultipleChoiceQuestion> => {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on this text: "${passage.substring(0, 1000)}...", generate 1 multiple choice question with 4 options and the correct answer index. Language: Indonesia.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswerIndex: { type: Type.INTEGER }
        },
        required: ["question", "options", "correctAnswerIndex"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const generateSingleShortAnswer = async (passage: string, apiKey: string): Promise<ShortAnswerQuestion> => {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on this text: "${passage.substring(0, 1000)}...", generate 1 short answer/essay question and a sample answer. Language: Indonesia.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          sampleAnswer: { type: Type.STRING }
        },
        required: ["question", "sampleAnswer"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const generateIllustration = async (prompt: string, apiKey: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: {
        parts: [
          { text: `Create a simple, clear, black and white line art educational illustration suitable for a worksheet about: ${prompt}. White background. Minimalist style.` }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image generated");
  } catch (error) {
    console.error("Error generating illustration:", error);
    throw error;
  }
};