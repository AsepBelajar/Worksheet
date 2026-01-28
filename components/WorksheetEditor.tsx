import React, { useState, useEffect } from 'react';
import { WorksheetData, VocabularyItem, MultipleChoiceQuestion, ShortAnswerQuestion } from '../types';
import { Trash2, Plus, CheckCircle, Circle, Type as TypeIcon, Image as ImageIcon, Users, BookOpen, Wand2, Loader2, RotateCcw, Upload, X } from 'lucide-react';
import { generateIllustration, generateSingleMCQ, generateSingleShortAnswer, generateSingleVocab } from '../services/gemini';

interface WorksheetEditorProps {
  data: WorksheetData;
  onChange: (newData: WorksheetData) => void;
  apiKey: string;
}

// Simple Toast Notification Component
const Toast: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-4 right-4 bg-slate-800 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-fade-in z-50 no-print">
      <span>{message}</span>
      <button onClick={onClose} className="text-slate-400 hover:text-white">
        <X size={16} />
      </button>
    </div>
  );
};

const AutoResizeTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [props.value]);

  return (
    <>
      <textarea
        ref={textareaRef}
        {...props}
        rows={1}
        className={`${props.className || ''} print:hidden resize-none overflow-hidden w-full bg-white text-black border-b border-transparent hover:border-slate-300 focus:border-primary focus:ring-0 rounded-none px-1 py-0.5 transition-all placeholder-slate-300`}
      />
      <div 
        className={`${props.className || ''} hidden print:block whitespace-pre-wrap border-none px-1 py-0.5`}
        style={{ minHeight: '1.5em' }}
      >
        {props.value}
      </div>
    </>
  );
};

/**
 * A wrapper for a single A4 page.
 * Uses break-after: page to ensure browsers split pages correctly.
 */
const A4Page: React.FC<{ children: React.ReactNode; className?: string; pageBreak?: boolean }> = ({ children, className = '', pageBreak = true }) => {
  return (
    <div className={`
      relative
      bg-white shadow-lg mx-auto p-8 md:p-12 mb-8 
      max-w-[21cm] min-h-[29.7cm] 
      print:shadow-none print:m-0 print:w-full print:max-w-none print:min-h-[29.7cm] print:h-auto print:mb-0
      print:p-[1.5cm] 
      print:overflow-visible
      a4-page-container
      ${pageBreak ? 'print:break-after-page' : ''}
      ${className}
    `}>
      {children}
    </div>
  );
};

export const WorksheetEditor: React.FC<WorksheetEditorProps> = ({ data, onChange, apiKey }) => {
  const [generatingImgIndex, setGeneratingImgIndex] = useState<number | null>(null);
  const [addingItemType, setAddingItemType] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const updateField = (field: keyof WorksheetData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const updateVocab = (index: number, field: keyof VocabularyItem, value: string) => {
    const newVocab = [...data.vocabulary];
    newVocab[index] = { ...newVocab[index], [field]: value };
    updateField('vocabulary', newVocab);
  };

  const addVocab = async () => {
    setAddingItemType('vocab');
    try {
      const newItem = await generateSingleVocab(data.readingPassage, apiKey);
      const newVocab = [...data.vocabulary, newItem];
      updateField('vocabulary', newVocab);
      setNotification("Kosakata berhasil ditambahkan!");
    } catch (e) {
      alert("Gagal menambahkan kosakata. Coba lagi.");
    } finally {
      setAddingItemType(null);
    }
  };

  const updateMCQ = (index: number, field: keyof MultipleChoiceQuestion, value: any) => {
    const newMCQ = [...data.multipleChoice];
    newMCQ[index] = { ...newMCQ[index], [field]: value };
    updateField('multipleChoice', newMCQ);
  };

  const updateMCQOption = (qIndex: number, oIndex: number, value: string) => {
    const newMCQ = [...data.multipleChoice];
    const newOptions = [...newMCQ[qIndex].options];
    newOptions[oIndex] = value;
    newMCQ[qIndex] = { ...newMCQ[qIndex], options: newOptions };
    updateField('multipleChoice', newMCQ);
  };

  const addMCQ = async () => {
    setAddingItemType('mcq');
    try {
      const newItem = await generateSingleMCQ(data.readingPassage, apiKey);
      const newMCQ = [...data.multipleChoice, newItem];
      updateField('multipleChoice', newMCQ);
      setNotification("Soal Pilihan Ganda berhasil ditambahkan!");
    } catch (e) {
      alert("Gagal menambahkan soal. Coba lagi.");
    } finally {
      setAddingItemType(null);
    }
  };

  const updateShortAnswer = (index: number, field: keyof ShortAnswerQuestion, value: string) => {
    const newSA = [...data.shortAnswer];
    newSA[index] = { ...newSA[index], [field]: value };
    updateField('shortAnswer', newSA);
  };

  const addShortAnswer = async () => {
    setAddingItemType('shortAnswer');
    try {
      const newItem = await generateSingleShortAnswer(data.readingPassage, apiKey);
      const newSA = [...data.shortAnswer, newItem];
      updateField('shortAnswer', newSA);
      setNotification("Soal Isian berhasil ditambahkan!");
    } catch (e) {
      alert("Gagal menambahkan pertanyaan. Coba lagi.");
    } finally {
      setAddingItemType(null);
    }
  };

  const updateSummaryPoint = (index: number, value: string) => {
    const newPoints = [...data.summaryPoints];
    newPoints[index] = value;
    updateField('summaryPoints', newPoints);
  };

  const updateDrawPrompt = (index: number, field: 'prompt' | 'imageUrl', value: string) => {
    const newPrompts = [...data.drawAndExplainPrompts];
    if (!newPrompts[index]) return;
    
    if (field === 'prompt') {
      newPrompts[index] = { ...newPrompts[index], prompt: value };
    } else {
      newPrompts[index] = { ...newPrompts[index], imageUrl: value };
    }
    updateField('drawAndExplainPrompts', newPrompts);
  };

  const handleGenerateImage = async (index: number) => {
    const promptItem = data.drawAndExplainPrompts[index];
    if (!promptItem.prompt) return;

    setGeneratingImgIndex(index);
    try {
      const base64Image = await generateIllustration(promptItem.prompt, apiKey);
      updateDrawPrompt(index, 'imageUrl', base64Image);
      setNotification("Gambar berhasil dibuat!");
    } catch (error) {
      alert("Gagal membuat gambar. Pastikan API Key valid dan mendukung model gambar.");
    } finally {
      setGeneratingImgIndex(null);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateDrawPrompt(index, 'imageUrl', reader.result as string);
        setNotification("Gambar berhasil diupload!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearImage = (index: number) => {
    const newPrompts = [...data.drawAndExplainPrompts];
    if (newPrompts[index]) {
       const { imageUrl, ...rest } = newPrompts[index];
       newPrompts[index] = rest;
       updateField('drawAndExplainPrompts', newPrompts);
       setNotification("Gambar dihapus.");
    }
  };

  const removeArrayItem = (field: keyof WorksheetData, index: number) => {
    // Direct removal without window.confirm (using Undo/notification logic is better UX, but for now just direct)
    if (Array.isArray(data[field])) {
      const newArray = [...(data[field] as any[])];
      newArray.splice(index, 1);
      updateField(field, newArray);
      setNotification("Item berhasil dihapus.");
    }
  };

  return (
    <div className="w-full">
      {notification && <Toast message={notification} onClose={() => setNotification(null)} />}

      {/* --- PAGE 1: READING & SUMMARY --- */}
      <A4Page>
        {/* Header */}
        <div className="border-b-4 border-black/10 pb-6 mb-8">
          <AutoResizeTextarea
            value={data.title}
            onChange={(e) => updateField('title', e.target.value)}
            className="text-4xl font-bold text-black text-center !bg-transparent !border-0"
            placeholder="Judul Lembar Kerja"
          />
          
          {/* Responsive Header Info */}
          <div className="mt-8 pt-4 border-t border-slate-200 text-black font-mono text-sm grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Class (Left on desktop, Top on mobile) */}
            <div className="flex items-center gap-2">
              <span className="no-print text-slate-500 whitespace-nowrap">Kelas:</span>
              <div className="flex-1">
                 <AutoResizeTextarea
                    value={data.gradeLevel}
                    onChange={(e) => updateField('gradeLevel', e.target.value)}
                    className="font-medium uppercase tracking-wide text-black !bg-transparent !border-0 border-b border-black/50"
                  />
              </div>
            </div>

            {/* Name and Date (Right on desktop, Bottom on mobile) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex flex-col">
                 <span className="text-xs text-slate-400 mb-1 no-print">Nama Siswa</span>
                 <div className="border-b-2 border-black/20 h-8 flex items-end pb-1">
                   Nama: __________________
                 </div>
              </div>
              <div className="flex flex-col">
                 <span className="text-xs text-slate-400 mb-1 no-print">Tanggal</span>
                 <div className="border-b-2 border-black/20 h-8 flex items-end pb-1">
                   Tanggal: _________________
                 </div>
              </div>
            </div>

          </div>
        </div>

        {/* Reading Passage */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-primary uppercase tracking-wider mb-4 flex items-center gap-2 border-b-2 border-primary/10 pb-2">
            <TypeIcon size={24} className="no-print" /> Membaca
          </h2>
          <AutoResizeTextarea
            value={data.readingPassage}
            onChange={(e) => updateField('readingPassage', e.target.value)}
            className="text-lg leading-relaxed text-black text-justify !px-0 !bg-transparent !border-0"
            placeholder="Tulis materi bacaan di sini..."
          />
        </section>

        {/* Summary */}
        <section className="mb-8 p-6 bg-yellow-50 rounded-xl border border-yellow-200 print:bg-yellow-50 print:border-slate-300">
          <h2 className="text-lg font-bold text-black uppercase tracking-wider mb-4">
             Ringkasan
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            {data.summaryPoints.map((point, idx) => (
              <li key={idx} className="pl-2">
                 <AutoResizeTextarea
                    value={point}
                    onChange={(e) => updateSummaryPoint(idx, e.target.value)}
                    className="text-black font-medium !bg-transparent"
                  />
              </li>
            ))}
          </ul>
        </section>
      </A4Page>

      {/* --- PAGE 2: VOCABULARY --- */}
      <A4Page>
        <section className="mb-10">
          <div className="flex justify-between items-center mb-6 border-b-2 border-primary/10 pb-2">
             <h2 className="text-xl font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="no-print" /> Kosakata
            </h2>
            <button 
              type="button"
              onClick={addVocab} 
              disabled={addingItemType === 'vocab'}
              className="no-print flex items-center gap-1 text-sm text-primary hover:bg-primary/5 px-3 py-1 rounded-full transition-colors disabled:opacity-50"
            >
              {addingItemType === 'vocab' ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
              Tambah Kata (AI)
            </button>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {data.vocabulary.map((item, idx) => (
              <div key={idx} className="border border-slate-300 rounded-lg p-4 bg-white hover:border-primary/50 transition-colors group relative print:border-black break-inside-avoid">
                <div className="flex justify-between items-start mb-2">
                   <div className="flex-1">
                      <AutoResizeTextarea
                        value={item.term}
                        onChange={(e) => updateVocab(idx, 'term', e.target.value)}
                        className="text-xl font-bold text-black !bg-transparent !px-0"
                        placeholder="Istilah"
                      />
                      <AutoResizeTextarea
                        value={item.partOfSpeech}
                        onChange={(e) => updateVocab(idx, 'partOfSpeech', e.target.value)}
                        className="text-sm font-semibold text-slate-500 italic !bg-transparent !px-0"
                        placeholder="Jenis Kata"
                      />
                   </div>
                   <button 
                      type="button"
                      onClick={() => removeArrayItem('vocabulary', idx)}
                      className="no-print text-slate-300 hover:text-red-500 p-2 bg-white rounded-full shadow-sm hover:shadow transition-colors"
                      title="Hapus"
                    >
                      <Trash2 size={16} />
                    </button>
                </div>
                
                <div className="space-y-2 mt-2">
                  <AutoResizeTextarea
                    value={item.definition}
                    onChange={(e) => updateVocab(idx, 'definition', e.target.value)}
                    className="text-black !bg-transparent"
                    placeholder="Definisi..."
                  />
                  <div className="flex items-start gap-2 text-slate-500 text-sm italic">
                    <span>Example:</span>
                    <AutoResizeTextarea
                      value={item.exampleSentence}
                      onChange={(e) => updateVocab(idx, 'exampleSentence', e.target.value)}
                      className="text-slate-600 flex-1 !py-0 !bg-transparent"
                      placeholder="Contoh kalimat..."
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </A4Page>

      {/* --- PAGE 3: MCQ --- */}
      <A4Page>
         <section className="mb-10">
          <div className="flex justify-between items-center mb-6 border-b-2 border-primary/10 pb-2">
             <h2 className="text-xl font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                <CheckCircle className="no-print" /> Pilihan Ganda
            </h2>
            <button 
              type="button"
              onClick={addMCQ} 
              disabled={addingItemType === 'mcq'}
              className="no-print flex items-center gap-1 text-sm text-primary hover:bg-primary/5 px-3 py-1 rounded-full transition-colors disabled:opacity-50"
            >
              {addingItemType === 'mcq' ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
              Tambah Soal (AI)
            </button>
          </div>

          <div className="space-y-8">
            {data.multipleChoice.map((q, qIdx) => (
              <div key={qIdx} className="group relative pl-4 border-l-4 border-slate-200 hover:border-primary/30 transition-colors print:border-black break-inside-avoid">
                <div className="flex gap-3 mb-3">
                  <span className="font-bold text-black text-lg">{qIdx + 1}.</span>
                  <div className="flex-1">
                    <AutoResizeTextarea
                      value={q.question}
                      onChange={(e) => updateMCQ(qIdx, 'question', e.target.value)}
                      className="font-bold text-black text-lg mb-2 !bg-transparent"
                      placeholder="Pertanyaan..."
                    />
                     <div className="grid grid-cols-1 gap-2 pl-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-3">
                          <button 
                            type="button"
                            className={`no-print flex-shrink-0 ${q.correctAnswerIndex === oIdx ? 'text-green-500' : 'text-slate-300 hover:text-slate-400'}`}
                            onClick={() => updateMCQ(qIdx, 'correctAnswerIndex', oIdx)}
                            title="Tandai sebagai kunci jawaban"
                          >
                            {q.correctAnswerIndex === oIdx ? <CheckCircle size={18} /> : <Circle size={18} />}
                          </button>
                          <span className="font-bold text-black/60 w-5 flex-shrink-0 text-center border border-slate-300 rounded print:border-black">{String.fromCharCode(65 + oIdx)}</span>
                          <AutoResizeTextarea
                            value={opt}
                            onChange={(e) => updateMCQOption(qIdx, oIdx, e.target.value)}
                            className={`text-black ${q.correctAnswerIndex === oIdx ? 'font-medium text-green-800 bg-green-50' : '!bg-transparent'}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                   <button 
                    type="button"
                    onClick={() => removeArrayItem('multipleChoice', qIdx)}
                    className="no-print text-slate-300 hover:text-red-500 p-2 absolute right-0 top-0 transition-colors"
                    title="Hapus"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </A4Page>

      {/* --- PAGE 4: SHORT ANSWER --- */}
      <A4Page>
         <section className="mb-10">
          <div className="flex justify-between items-center mb-6 border-b-2 border-primary/10 pb-2">
             <h2 className="text-xl font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                <TypeIcon className="no-print" /> Jawaban Singkat
            </h2>
            <button 
              type="button"
              onClick={addShortAnswer} 
              disabled={addingItemType === 'shortAnswer'}
              className="no-print flex items-center gap-1 text-sm text-primary hover:bg-primary/5 px-3 py-1 rounded-full transition-colors disabled:opacity-50"
            >
              {addingItemType === 'shortAnswer' ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
              Tambah Soal (AI)
            </button>
          </div>

          <div className="space-y-8">
            {data.shortAnswer.map((q, idx) => (
              <div key={idx} className="group relative border-2 border-slate-300 rounded-lg p-4 print:border-black break-inside-avoid">
                <div className="flex gap-2 mb-2">
                  <span className="font-bold text-black text-lg">{idx + 1}.</span>
                  <div className="flex-1">
                     <AutoResizeTextarea
                      value={q.question}
                      onChange={(e) => updateShortAnswer(idx, 'question', e.target.value)}
                      className="font-bold text-black text-lg mb-4 !bg-transparent"
                      placeholder="Pertanyaan esai..."
                    />
                  </div>
                   <button 
                    type="button"
                    onClick={() => removeArrayItem('shortAnswer', idx)}
                    className="no-print text-slate-300 hover:text-red-500 p-1 self-start transition-colors"
                    title="Hapus"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                 {/* Writing Area */}
                <div className="w-full h-32 bg-white border border-slate-300 rounded p-2 print:border-0 print:p-0">
                  <div className="print-only w-full h-full flex flex-col justify-evenly">
                      <div className="border-b border-black/20 h-8"></div>
                      <div className="border-b border-black/20 h-8"></div>
                      <div className="border-b border-black/20 h-8"></div>
                  </div>
                </div>
                {/* Answer Key */}
                 <div className="mt-4 no-print print:hidden bg-yellow-50 p-3 rounded border border-yellow-200">
                    <span className="text-xs font-bold text-yellow-700 uppercase tracking-wide">Kunci Jawaban Guru:</span>
                    <AutoResizeTextarea
                      value={q.sampleAnswer}
                      onChange={(e) => updateShortAnswer(idx, 'sampleAnswer', e.target.value)}
                      className="text-sm text-slate-800 mt-1 !bg-transparent"
                      placeholder="Jawaban yang diharapkan..."
                    />
                  </div>
              </div>
            ))}
          </div>
        </section>
      </A4Page>

      {/* --- PAGE 5: THINK PAIR SHARE --- */}
      <A4Page>
         <section className="mb-10 flex flex-col">
          <h2 className="text-xl font-bold text-primary uppercase tracking-wider mb-6 flex items-center gap-2 border-b-2 border-primary/10 pb-2">
            <Users className="no-print" /> Pikir Pasang Bagikan
          </h2>
          
          <div className="border-2 border-black rounded-lg overflow-hidden flex flex-col print:border-black break-inside-avoid">
            {/* Top Question Box */}
            <div className="p-6 border-b-2 border-black bg-slate-50 print:bg-slate-100">
              <label className="block font-bold text-slate-500 uppercase text-xs mb-2">Instruksi: Baca pertanyaan dan jawab sendiri, lalu diskusikan dengan teman.</label>
               <AutoResizeTextarea
                  value={data.thinkPairShareQuestion}
                  onChange={(e) => updateField('thinkPairShareQuestion', e.target.value)}
                  className="font-bold text-xl text-black w-full !bg-transparent"
                  placeholder="Pertanyaan diskusi..."
                />

                {/* Teacher's Answer Key - Hidden in Print */}
                <div className="mt-4 no-print print:hidden bg-yellow-50 p-3 rounded border border-yellow-200">
                  <span className="text-xs font-bold text-yellow-700 uppercase tracking-wide">Kunci Jawaban Guru:</span>
                  <AutoResizeTextarea
                    value={data.thinkPairShareAnswerKey || ''}
                    onChange={(e) => updateField('thinkPairShareAnswerKey', e.target.value)}
                    className="text-sm text-slate-800 mt-1 !bg-transparent"
                    placeholder="Jawaban atau poin diskusi yang diharapkan..."
                  />
                </div>
            </div>

            {/* Grid for responses */}
            <div className="flex flex-col divide-y-2 divide-black">
              
              {/* My Thoughts */}
              <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x-2 divide-black min-h-[160px]">
                <div className="md:w-[220px] bg-blue-50 p-4 print:bg-blue-50 flex-shrink-0">
                  <h3 className="font-bold text-lg text-black">Saya Pikir...</h3>
                  <p className="text-sm text-slate-600 mt-1">Jawablah pertanyaan menggunakan pengetahuan Anda sendiri sebelum berdiskusi.</p>
                </div>
                <div className="flex-1 p-4 bg-white print:bg-white">
                  {/* Empty space for student writing */}
                </div>
              </div>

               {/* Partner Thoughts */}
              <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x-2 divide-black min-h-[160px]">
                <div className="md:w-[220px] bg-green-50 p-4 print:bg-green-50 flex-shrink-0">
                  <h3 className="font-bold text-lg text-black">Rekan Saya Berpikir...</h3>
                  <p className="text-sm text-slate-600 mt-1">Catat tanggapan rekan Anda. Apa persamaannya? Apa perbedaannya?</p>
                </div>
                <div className="flex-1 p-4 bg-white print:bg-white">
                  {/* Empty space for student writing */}
                </div>
              </div>

               {/* We Share */}
              <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x-2 divide-black min-h-[160px]">
                <div className="md:w-[220px] bg-purple-50 p-4 print:bg-purple-50 flex-shrink-0">
                  <h3 className="font-bold text-lg text-black">Kami Akan Membagikan...</h3>
                  <p className="text-sm text-slate-600 mt-1">Simpulkan apa yang akan kalian sampaikan kepada kelas.</p>
                </div>
                <div className="flex-1 p-4 bg-white print:bg-white">
                  {/* Empty space for student writing */}
                </div>
              </div>

            </div>
          </div>
        </section>
      </A4Page>

      {/* --- PAGE 6: DRAW & EXPLAIN --- */}
      <A4Page pageBreak={false}>
         <section className="mb-10">
          <h2 className="text-xl font-bold text-primary uppercase tracking-wider mb-6 flex items-center gap-2 border-b-2 border-primary/10 pb-2">
            <ImageIcon className="no-print" /> Gambar dan Jelaskan
          </h2>
          <p className="mb-6 text-slate-600">Instruksi: Perhatikan gambar dari konsep berikut dan jelaskan dengan kata-kata Anda sendiri.</p>

          <div className="space-y-8">
            {data.drawAndExplainPrompts.map((item, idx) => (
              <div key={idx} className="border-2 border-black rounded-xl overflow-hidden print:border-black break-inside-avoid">
                {/* Header */}
                <div className="bg-slate-100 border-b-2 border-black p-3 text-center print:bg-slate-50">
                   <AutoResizeTextarea
                      value={item.prompt}
                      onChange={(e) => updateDrawPrompt(idx, 'prompt', e.target.value)}
                      className="text-center font-bold text-black !bg-transparent"
                      placeholder="Konsep untuk digambar..."
                    />
                </div>
                <div className="flex flex-col md:flex-row border-black">
                   {/* Image Section */}
                   <div className="w-full md:w-1/2 min-h-[300px] relative border-b-2 md:border-b-0 md:border-r-2 border-black group">
                      <span className="absolute top-2 left-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-white/50 px-1 border border-slate-200 rounded z-10">Perhatikan Gambar</span>
                      
                      <div className="w-full h-full flex items-center justify-center p-4">
                         {item.imageUrl ? (
                           <img 
                            src={item.imageUrl} 
                            alt={item.prompt} 
                            className="max-w-full max-h-[250px] object-contain filter grayscale contrast-125"
                           />
                         ) : (
                           <ImageIcon size={48} className="text-slate-200" />
                         )}
                      </div>

                      {/* Controls (Hidden on Print) */}
                      <div className="no-print absolute top-2 right-2 flex gap-2">
                         {item.imageUrl ? (
                           <button 
                             type="button"
                             onClick={() => handleClearImage(idx)}
                             className="p-2 bg-red-100 text-red-600 rounded-full hover:bg-red-200 shadow-sm"
                             title="Hapus Gambar"
                           >
                             <Trash2 size={16} />
                           </button>
                         ) : null}
                         
                         <label 
                            className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 shadow-sm cursor-pointer flex items-center justify-center"
                            title="Upload Gambar"
                         >
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden"
                              onChange={(e) => handleImageUpload(e, idx)}
                            />
                            <Upload size={16} />
                         </label>

                         <button 
                           type="button"
                           onClick={() => handleGenerateImage(idx)}
                           disabled={generatingImgIndex === idx}
                           className="p-2 bg-primary/10 text-primary rounded-full hover:bg-primary/20 shadow-sm flex items-center gap-1 font-bold text-xs"
                           title={item.imageUrl ? "Generate Ulang" : "Buat Gambar Otomatis"}
                         >
                           {generatingImgIndex === idx ? (
                             <Loader2 size={16} className="animate-spin" />
                           ) : (
                             <>
                               {item.imageUrl ? <RotateCcw size={16} /> : <Wand2 size={16} />}
                             </>
                           )}
                         </button>
                      </div>
                   </div>
                   
                   {/* Explanation Section */}
                   <div className="w-full md:w-1/2 min-h-[300px] p-4 relative bg-white">
                      <span className="absolute top-2 left-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-white/50 px-1 border border-slate-200 rounded">Penjelasan</span>
                      <div className="mt-8 flex flex-col gap-8 h-full">
                         {[1,2,3,4,5,6].map(i => (
                            <div key={i} className="border-b border-black/20 w-full h-6 flex-shrink-0"></div>
                         ))}
                      </div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </A4Page>

    </div>
  );
};