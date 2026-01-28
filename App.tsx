import React, { useState } from 'react';
import { GradeLevel, WorksheetData } from './types';
import { generateWorksheet } from './services/gemini';
import { WorksheetEditor } from './components/WorksheetEditor';
import { Sparkles, Printer, FileText, ChevronRight, Loader2, AlertCircle, BookOpen } from 'lucide-react';

const App: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(GradeLevel.SD_4);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [worksheet, setWorksheet] = useState<WorksheetData | null>(null);

  // Hardcoded key check for demo purposes, in production this should be handled securely or via user input
  const apiKey = process.env.API_KEY || '';

  const handleGenerate = async () => {
    if (!apiKey) {
      setError("API Key tidak ditemukan. Pastikan environment variable API_KEY sudah diset.");
      return;
    }
    if (!topic.trim()) {
      setError("Mohon isi topik atau materi terlebih dahulu.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await generateWorksheet(topic, grade, apiKey);
      setWorksheet(data);
    } catch (err: any) {
      setError(err.message || "Gagal menghasilkan worksheet. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-100 print:bg-white print:block">
      
      {/* Sidebar - Controls */}
      {/* Changed: Static on mobile (w-full), Sticky on Desktop (w-96) to prevent overlap */}
      <aside className="no-print w-full md:w-96 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex-shrink-0 flex flex-col md:h-screen md:sticky md:top-0 z-10">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-primary font-bold text-2xl">
            <BookOpen />
            <span>EduGen</span>
          </div>
          <p className="text-slate-500 text-sm mt-1">AI Worksheet Generator</p>
        </div>

        <div className="p-6 flex-1 space-y-6 overflow-y-auto">
          
          {/* Topic Input */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Apa yang ingin diajarkan?
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Contoh: Siklus Air, Pahlawan Revolusi, Sistem Tata Surya, atau tempel teks bacaan di sini..."
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all h-32 resize-y text-sm bg-white text-slate-900"
            />
            <p className="text-xs text-slate-400 mt-1">Bisa berupa topik singkat atau materi teks panjang.</p>
          </div>

          {/* Grade Selector */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Tingkat Kelas
            </label>
            <div className="space-y-4">
              
              {/* SD Section */}
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Sekolah Dasar (SD)</div>
                <div className="grid grid-cols-3 gap-2">
                  {[GradeLevel.SD_1, GradeLevel.SD_2, GradeLevel.SD_3, GradeLevel.SD_4, GradeLevel.SD_5, GradeLevel.SD_6].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGrade(g)}
                      className={`px-1 py-2 rounded-lg text-xs font-medium transition-all text-center border ${
                        grade === g 
                          ? 'bg-primary text-white border-primary shadow-sm' 
                          : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'
                      }`}
                    >
                      {g.replace('SD Kelas ', 'Kelas ')}
                    </button>
                  ))}
                </div>
              </div>

               {/* SMP Section */}
               <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">SMP</div>
                <div className="grid grid-cols-3 gap-2">
                  {[GradeLevel.SMP_7, GradeLevel.SMP_8, GradeLevel.SMP_9].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGrade(g)}
                      className={`px-1 py-2 rounded-lg text-xs font-medium transition-all text-center border ${
                        grade === g 
                          ? 'bg-primary text-white border-primary shadow-sm' 
                          : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'
                      }`}
                    >
                      {g.replace('SMP Kelas ', 'Kelas ')}
                    </button>
                  ))}
                </div>
              </div>

               {/* SMA Section */}
               <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">SMA / SMK</div>
                <div className="grid grid-cols-3 gap-2">
                  {[GradeLevel.SMA_10, GradeLevel.SMA_11, GradeLevel.SMA_12].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGrade(g)}
                      className={`px-1 py-2 rounded-lg text-xs font-medium transition-all text-center border ${
                        grade === g 
                          ? 'bg-primary text-white border-primary shadow-sm' 
                          : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'
                      }`}
                    >
                      {g.replace('SMA Kelas ', 'Kelas ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Others */}
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Lainnya</div>
                <div className="grid grid-cols-1 gap-2">
                  {[GradeLevel.K, GradeLevel.University].map((g) => (
                    <button
                      key={g}
                      onClick={() => setGrade(g)}
                      className={`px-4 py-2 rounded-lg text-sm text-left transition-all flex items-center justify-between border ${
                        grade === g 
                          ? 'bg-primary text-white border-primary shadow-sm' 
                          : 'bg-white text-slate-600 border-slate-200 hover:border-primary/50'
                      }`}
                    >
                      {g}
                      {grade === g && <ChevronRight size={16} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isLoading || !topic}
            className={`w-full py-3 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-white transition-all transform active:scale-95 ${
              isLoading || !topic 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-gradient-to-r from-primary to-purple-600 hover:shadow-lg hover:shadow-primary/40'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" /> Sedang Membuat...
              </>
            ) : (
              <>
                <Sparkles size={20} /> Buat Worksheet
              </>
            )}
          </button>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-start gap-2">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} Edugen by tulisanguru.com</p>
        </div>
      </aside>

      {/* Main Content Area */}
      {/* Changed: Removed overflow-y-auto to allow window scrolling on mobile */}
      <main className="flex-1 p-4 md:p-8 print:p-0 print:bg-white print:w-full">
        
        {/* Toolbar (Hidden on Print) */}
        {worksheet && (
          <div className="no-print max-w-[21cm] mx-auto mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 sticky top-4 z-20">
            <div className="flex flex-col">
              <span className="font-bold text-slate-800">Preview Mode</span>
              <span className="text-xs text-slate-500">Klik teks di bawah untuk mengedit</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors font-medium text-sm"
              >
                <Printer size={16} /> Cetak / PDF
              </button>
            </div>
          </div>
        )}

        {/* Workspace State Handling */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
              <div className="relative bg-white p-4 rounded-2xl shadow-xl">
                <Loader2 className="animate-spin text-primary w-12 h-12" />
              </div>
            </div>
            <h3 className="mt-8 text-xl font-medium text-slate-700">Sedang menyusun materi...</h3>
            <p className="text-sm mt-2">AI sedang membuat soal dan bacaan untuk {grade}.</p>
          </div>
        ) : worksheet ? (
          <WorksheetEditor 
            data={worksheet} 
            onChange={setWorksheet} 
            apiKey={apiKey}
          />
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center max-w-lg mx-auto py-12">
            <div className="bg-white p-6 rounded-full shadow-lg mb-6 rotate-3 transform transition-transform hover:rotate-0">
              <FileText size={48} className="text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-slate-800 mb-4">Buat Lembar Kerja Instan</h1>
            <p className="text-slate-500 leading-relaxed mb-8">
              Masukkan topik apapun di atas, pilih jenjang kelas, dan AI akan membuatkan materi bacaan lengkap dengan soal latihan dalam hitungan detik.
            </p>
            
            {/* Feature Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left w-full">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
                <div className="font-bold text-slate-700 mb-1">Cepat</div>
                <div className="text-xs text-slate-500">Hemat waktu persiapan mengajar berjam-jam.</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
                 <div className="font-bold text-slate-700 mb-1">Fleksibel</div>
                <div className="text-xs text-slate-500">Edit semua bagian materi sesuai kebutuhan siswa.</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
                 <div className="font-bold text-slate-700 mb-1">Lengkap</div>
                <div className="text-xs text-slate-500">Bacaan, Kosakata, PG, Esai, dan Refleksi siap pakai.</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;