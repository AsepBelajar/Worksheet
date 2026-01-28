export enum GradeLevel {
  K = "TK / PAUD",
  SD_1 = "SD Kelas 1",
  SD_2 = "SD Kelas 2",
  SD_3 = "SD Kelas 3",
  SD_4 = "SD Kelas 4",
  SD_5 = "SD Kelas 5",
  SD_6 = "SD Kelas 6",
  SMP_7 = "SMP Kelas 7",
  SMP_8 = "SMP Kelas 8",
  SMP_9 = "SMP Kelas 9",
  SMA_10 = "SMA Kelas 10",
  SMA_11 = "SMA Kelas 11",
  SMA_12 = "SMA Kelas 12",
  University = "Mahasiswa / Umum"
}

export interface VocabularyItem {
  term: string;
  partOfSpeech: string; // e.g., "Kata Benda"
  definition: string;
  exampleSentence: string;
}

export interface MultipleChoiceOption {
  text: string;
  isCorrect: boolean;
}

export interface MultipleChoiceQuestion {
  question: string;
  options: string[]; // Simple array of strings for the schema
  correctAnswerIndex: number;
}

export interface ShortAnswerQuestion {
  question: string;
  sampleAnswer: string;
}

export interface DrawAndExplainItem {
  prompt: string;
  imageUrl?: string; // Optional base64 image string
}

export interface WorksheetData {
  title: string;
  gradeLevel: string;
  readingPassage: string;
  summaryPoints: string[]; // New: Bullet points for summary
  vocabulary: VocabularyItem[];
  multipleChoice: MultipleChoiceQuestion[];
  shortAnswer: ShortAnswerQuestion[];
  thinkPairShareQuestion: string; // New: Question for the Think-Pair-Share activity
  thinkPairShareAnswerKey?: string; // New: Answer key for teacher
  drawAndExplainPrompts: DrawAndExplainItem[]; // Updated to object array
}

export interface GenerationRequest {
  topic: string;
  grade: GradeLevel;
  additionalInstructions?: string;
}