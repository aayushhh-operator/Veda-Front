import React, { useState } from 'react';
import { FileText, Download, Sparkles, RefreshCw, Printer } from 'lucide-react';
import type { GeneratedPaper } from '@vedaai/shared';
import { Button } from '@/components/ui/button';
import { getPdfDownloadUrl } from '@/lib/api';

interface GeneratedPaperViewProps {
  paper: GeneratedPaper;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}

export default function GeneratedPaperView({
  paper,
  onRegenerate,
  isRegenerating = false,
}: GeneratedPaperViewProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const url = getPdfDownloadUrl(paper.id);
      
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `paper-${paper.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setDownloading(false);
    }
  };

  const getDifficultyPrefix = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'easy':
        return '[Easy]';
      case 'medium':
      case 'moderate':
        return '[Moderate]';
      case 'hard':
      case 'challenging':
        return '[Challenging]';
      default:
        return `[${diff.charAt(0).toUpperCase() + diff.slice(1)}]`;
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 max-w-4xl mx-auto my-6">
      
      {/* Outer Banner card matching Figma header exactly */}
      <div className="bg-[#2D2D30] text-white rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-lg">
        <div className="flex-1">
          <p className="text-sm font-medium leading-relaxed">
            Certainly, Lakshya! Here are customized Question Paper for your CBSE Grade 8 Science classes on the NCERT chapters:
          </p>
        </div>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="shrink-0 bg-white hover:bg-slate-50 text-slate-900 rounded-full px-5 py-2.5 flex items-center gap-2 text-xs font-bold transition-all shadow-md active:scale-95"
        >
          <Printer className="h-4 w-4" />
          {downloading ? 'Preparing PDF...' : 'Download as PDF'}
        </button>
      </div>

      {/* The Paper card layout matching Figma exactly */}
      <div className="bg-white text-slate-900 border border-slate-200 shadow-xl rounded-2xl p-4 sm:p-12 md:p-16 relative overflow-hidden font-serif leading-relaxed">
        
        {/* School Header */}
        <div className="text-center mb-8">
          <h1 className="text-xl sm:text-2xl font-bold tracking-wide text-slate-900 uppercase font-serif mb-1">
            {paper.schoolName}
          </h1>
          <h2 className="text-md font-bold uppercase tracking-wide text-slate-800 font-serif">
            Subject: {paper.subject}
          </h2>
          <h2 className="text-md font-bold uppercase tracking-wide text-slate-800 font-serif mb-6">
            Class: {paper.grade}
          </h2>
        </div>

        {/* Paper parameters meta block */}
        <div className="flex flex-col gap-1 mb-8 text-sm font-semibold text-slate-700">
          <div>Time Allowed: {paper.duration} minutes</div>
          <div className="flex justify-between">
            <span>Maximum Marks: {paper.totalMarks}</span>
          </div>
        </div>

        {/* Compulsory Instruction */}
        <p className="text-sm font-bold text-slate-800 mb-6 italic">
          All questions are compulsory unless stated otherwise.
        </p>

        {/* Student parameters */}
        <div className="flex flex-col gap-3 mb-8 text-sm max-w-md">
          <div className="flex items-end gap-2">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-500">Name:</span>
            <div className="flex-1 border-b border-slate-400 h-5"></div>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-500">Roll Number:</span>
            <div className="flex-1 border-b border-slate-400 h-5"></div>
          </div>
          <div className="flex items-end gap-2">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-500">Class: {paper.grade} Section:</span>
            <div className="flex-1 border-b border-slate-400 h-5"></div>
          </div>
        </div>

        {/* Section List */}
        <div className="flex flex-col gap-10">
          {paper.sections.map((section) => (
            <div key={section.id} className="flex flex-col gap-4">
              
              {/* Section Header */}
              <div className="text-center mb-4">
                <h3 className="text-md font-extrabold uppercase tracking-wide text-slate-900 font-serif inline-block border-b border-slate-800 pb-0.5">
                  {section.title}
                </h3>
                
                {/* Section subtext */}
                <p className="text-xs italic text-slate-600 mt-2 font-serif font-bold">
                  {section.instruction}
                </p>
              </div>

              {/* Questions list */}
              <div className="flex flex-col gap-6">
                {section.questions.map((question, qIdx) => (
                  <div key={question.id} className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-4">
                      {/* Formatted Question: {Num}. [{Difficulty}] {Text} [{Marks} Marks] */}
                      <div className="text-slate-900 text-sm leading-relaxed">
                        <span className="font-bold mr-2">{qIdx + 1}.</span>
                        <span className="font-bold mr-1.5">{getDifficultyPrefix(question.difficulty)}</span>
                        {question.text}
                        <span className="font-bold ml-1.5">[{question.marks} Marks]</span>
                      </div>
                    </div>

                    {/* MCQ Options */}
                    {question.type === 'mcq' && question.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 pl-6 mt-1 text-slate-800 text-sm">
                        {question.options.map((opt, oIdx) => {
                          const prefix = String.fromCharCode(65 + oIdx); // A, B, C, D
                          return (
                            <div key={oIdx}>
                              <span className="font-bold mr-2">{prefix})</span>
                              {opt}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Answer Key block matching Figma output bottom page area */}
        <div className="border-t border-slate-200 pt-8 mt-12">
          <h3 className="text-md font-extrabold uppercase tracking-wide text-slate-900 font-serif mb-4">
            Answer Key:
          </h3>
          <div className="flex flex-col gap-4 text-sm text-slate-700 font-sans">
            {paper.sections.map((section, sIdx) => (
              <div key={section.id} className="flex flex-col gap-2">
                <span className="font-bold text-slate-800 text-xs tracking-wider uppercase bg-slate-50 px-2.5 py-1 rounded border border-slate-100 w-fit">
                  {section.title} Solutions
                </span>
                
                <ol className="list-decimal list-inside flex flex-col gap-2 pl-2">
                  {section.questions.map((q, qIdx) => (
                    <li key={q.id} className="leading-relaxed">
                      <span className="font-bold text-slate-900 mr-1.5">Question {qIdx + 1}:</span>
                      {q.answerKey}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>

        {/* Paper End details */}
        <div className="text-center mt-12 text-slate-400 pt-4 border-t border-slate-50 text-[10px] uppercase tracking-widest font-sans font-bold">
          End of Question Paper
        </div>
      </div>
      
      {/* Footer controls for screen use */}
      {onRegenerate && (
        <div className="flex justify-end gap-3 px-1 no-print">
          <Button
            variant="outline"
            size="sm"
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="gap-2 h-9 border-slate-200 bg-white"
          >
            <RefreshCw className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`} />
            Regenerate Paper
          </Button>
        </div>
      )}
    </div>
  );
}
