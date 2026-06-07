'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus, 
  Sparkles, 
  AlertCircle, 
  Bell, 
  ChevronDown, 
  Calendar,
  Minus,
  X,
  GraduationCap,
  Menu
} from 'lucide-react';
import { z } from 'zod';
import type { AssignmentInput, QuestionConfig, QuestionType } from '@vedaai/shared';
import { assignmentInputSchema } from '@vedaai/shared';

import Sidebar from '@/components/Sidebar';
import FileUpload from '@/components/FileUpload';
import { useAssignmentStore } from '@/store/assignmentStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';

export default function NewAssignment() {
  const router = useRouter();
  const createAssignment = useAssignmentStore((state) => state.createAssignment);
  const connectWebSocket = useAssignmentStore((state) => state.connectWebSocket);
  const setMobileSidebarOpen = useAssignmentStore((state) => state.setMobileSidebarOpen);

  // Wizard Step State
  const [step, setStep] = useState(1);

  // Form states - Step 1: Basic Info
  const [schoolName, setSchoolName] = useState('Delhi Public School');
  const [title, setTitle] = useState('CBSE Grade 8 Science Paper');
  const [subject, setSubject] = useState('Science');
  const [grade, setGrade] = useState('Grade 8');
  const [duration, setDuration] = useState<number>(45);

  // Form states - Step 2: Details & Material
  const [dueDate, setDueDate] = useState('');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [uploadedFileContent, setUploadedFileContent] = useState('');
  const [questionConfigs, setQuestionConfigs] = useState<QuestionConfig[]>([
    { type: 'mcq', count: 4, marksPerQuestion: 1, difficulty: 'easy' },
    { type: 'short_answer', count: 3, marksPerQuestion: 2, difficulty: 'medium' },
  ]);

  const handleTextExtracted = (text: string) => {
    setUploadedFileContent(text);
  };

  const handleFileCleared = () => {
    setUploadedFileContent('');
  };

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Calculated totals
  const totalQuestions = questionConfigs.reduce((acc, c) => acc + c.count, 0);
  const totalMarks = questionConfigs.reduce((acc, c) => acc + (c.count * c.marksPerQuestion), 0);

  // Config row handlers
  const handleAddConfig = () => {
    setQuestionConfigs([
      ...questionConfigs,
      { type: 'long_answer', count: 5, marksPerQuestion: 5, difficulty: 'hard' },
    ]);
  };

  const handleRemoveConfig = (index: number) => {
    if (questionConfigs.length === 1) return;
    setQuestionConfigs(questionConfigs.filter((_, idx) => idx !== index));
  };

  const handleConfigChange = (index: number, updated: Partial<QuestionConfig>) => {
    const updatedConfigs = [...questionConfigs];
    updatedConfigs[index] = { ...updatedConfigs[index], ...updated } as QuestionConfig;
    setQuestionConfigs(updatedConfigs);
  };

  const handleIncrementCount = (index: number) => {
    const current = questionConfigs[index].count;
    handleConfigChange(index, { count: current + 1 });
  };

  const handleDecrementCount = (index: number) => {
    const current = questionConfigs[index].count;
    if (current > 1) {
      handleConfigChange(index, { count: current - 1 });
    }
  };

  const handleIncrementMarks = (index: number) => {
    const current = questionConfigs[index].marksPerQuestion;
    handleConfigChange(index, { marksPerQuestion: current + 1 });
  };

  const handleDecrementMarks = (index: number) => {
    const current = questionConfigs[index].marksPerQuestion;
    if (current > 1) {
      handleConfigChange(index, { marksPerQuestion: current - 1 });
    }
  };

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setValidationErrors({});
    setApiError(null);

    const inputData: AssignmentInput = {
      schoolName,
      title,
      subject,
      grade,
      dueDate,
      totalMarks,
      duration,
      questionConfigs,
      additionalInstructions: additionalInstructions || undefined,
      uploadedFileContent: uploadedFileContent || undefined,
    };

    // Validate with Zod schema
    const result = assignmentInputSchema.safeParse(inputData);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        const path = err.path.join('.');
        errors[path] = err.message;
      });
      setValidationErrors(errors);
      setSubmitting(false);
      return;
    }

    try {
      const assignmentId = await createAssignment(result.data);
      connectWebSocket(assignmentId);
      router.push(`/assignments/${assignmentId}`);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || 'Failed to submit assignment. Please try again.');
      setSubmitting(false);
    }
  };

  const getQuestionTypeLabel = (type: QuestionType) => {
    switch (type) {
      case 'mcq':
        return 'Multiple Choice Questions';
      case 'short_answer':
        return 'Short Questions';
      case 'long_answer':
        return 'Numerical Problems';
      case 'true_false':
        return 'Diagram/Graph-Based Questions';
      default:
        return 'Questions';
    }
  };

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen text-slate-800 font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-20 shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Hamburger menu for mobile */}
            <button 
              onClick={() => setMobileSidebarOpen(true)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 md:hidden transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button 
              onClick={() => step === 2 ? setStep(1) : router.push('/')}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm font-semibold">
              <span className="text-slate-400">Create Assignment</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-slate-700 hidden sm:inline">Set up a new assignment for your students</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 rounded-full hover:bg-slate-100 text-slate-600 transition-all relative">
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-500 rounded-full border border-white"></span>
            </button>
            
            <div className="flex items-center gap-2 pl-2 border-l border-slate-100">
              <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden shadow-sm">
                <img 
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&fit=crop&crop=faces" 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xs font-bold text-slate-700 hidden sm:inline">John Doe</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:inline" />
            </div>
          </div>
        </header>

        {/* Content canvas */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-4xl w-full mx-auto flex flex-col gap-6">
          
          {/* Step Progress Line matching selector mockup */}
          <div className="w-full flex items-center justify-center py-2 px-4 max-w-md mx-auto">
            <div className="w-full h-1 bg-slate-200 rounded-full flex relative">
              <div 
                className="h-full bg-slate-900 rounded-full transition-all duration-300"
                style={{ width: step === 1 ? '50%' : '100%' }}
              ></div>
              <div className="absolute left-[50%] -translate-x-1/2 -translate-y-1.5 w-4.5 h-4.5 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center text-[10px] font-black text-white">
                1
              </div>
              <div className={`absolute right-0 -translate-y-1.5 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-all ${
                step === 2 
                  ? 'bg-slate-900 border-white text-white' 
                  : 'bg-white border-slate-200 text-slate-400'
              }`}>
                2
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-10">
            {step === 1 ? (
              /* Step 1: Basic Parameters */
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Basic Parameters</h2>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">Define subject, title, and institutional metadata</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">School Name</label>
                    <Input
                      placeholder="e.g. Delhi Public School, Sector-4, Bokaro"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      className="border-slate-200 h-10 rounded-lg text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assignment Title</label>
                    <Input
                      placeholder="e.g. Science Chapter 1 Test"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="border-slate-200 h-10 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</label>
                    <Input
                      placeholder="e.g. English"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="border-slate-200 h-10 rounded-lg text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Grade / Class</label>
                    <Input
                      placeholder="e.g. Class 5th"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      className="border-slate-200 h-10 rounded-lg text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Duration (Minutes)</label>
                    <Input
                      type="number"
                      placeholder="e.g. 45"
                      value={duration || ''}
                      onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                      className="border-slate-200 h-10 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-50">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="bg-slate-950 text-white rounded-full py-2.5 px-8 hover:bg-slate-900 transition-all font-bold text-xs tracking-wider uppercase shadow-md"
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : (
              /* Step 2: Upload Material - Selector matching Figma mockup */
              <div className="space-y-6 animate-fade-in">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Assignment Details</h2>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">Basic information about your assignment</p>
                </div>

                {/* API error alert */}
                {apiError && (
                  <div className="flex items-start gap-2.5 text-sm text-rose-600 bg-rose-50 p-3 rounded-lg border border-rose-100">
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Error creating assessment</p>
                      <p className="text-xs opacity-90">{apiError}</p>
                    </div>
                  </div>
                )}

                {/* Material Upload */}
                <div className="space-y-2">
                  <FileUpload 
                    onTextExtracted={handleTextExtracted} 
                    onFileCleared={handleFileCleared} 
                  />
                  <p className="text-[10px] text-center text-slate-400 font-semibold uppercase tracking-wider">
                    Upload up to 10 PDF, TXT, or image reference files
                  </p>
                </div>

                {/* Due Date */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Due Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className={`pl-10 h-10 border-slate-200 rounded-lg text-sm ${
                        validationErrors.dueDate ? 'border-rose-400 focus-visible:ring-rose-200' : ''
                      }`}
                    />
                  </div>
                  {validationErrors.dueDate && (
                    <span className="text-[10px] text-rose-500 font-medium">{validationErrors.dueDate}</span>
                  )}
                </div>

                {/* Question Type Grid/Table */}
                <div className="space-y-3 mt-4">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Question Type</label>
                  
                  {/* Grid Header */}
                  <div className="hidden md:grid grid-cols-[1fr_110px_110px] gap-4 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <span>Question Type</span>
                    <span className="text-center">No. of Questions</span>
                    <span className="text-center">Marks</span>
                  </div>

                  {/* Rows */}
                  <div className="flex flex-col gap-3">
                    {questionConfigs.map((config, index) => (
                      <div 
                        key={index} 
                        className="grid grid-cols-1 md:grid-cols-[1fr_110px_110px] items-start md:items-center gap-3 md:gap-4 bg-slate-50/50 p-3 md:p-2 border border-slate-100 rounded-xl"
                      >
                        {/* Type Select */}
                        <div className="flex items-center gap-2 min-w-0 w-full">
                          <button
                            type="button"
                            onClick={() => handleRemoveConfig(index)}
                            disabled={questionConfigs.length === 1}
                            className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-rose-500 disabled:opacity-30 disabled:hover:text-slate-400 shrink-0"
                          >
                            <X className="h-4 w-4" />
                          </button>
                          
                          <Select 
                            value={config.type} 
                            onValueChange={(val: any) => handleConfigChange(index, { type: val as QuestionType })}
                          >
                            <SelectTrigger className="w-full h-9 bg-white border-slate-200 rounded-lg text-xs font-semibold">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="mcq">Multiple Choice Questions</SelectItem>
                              <SelectItem value="short_answer">Short Questions</SelectItem>
                              <SelectItem value="true_false">Diagram/Graph-Based Questions</SelectItem>
                              <SelectItem value="long_answer">Numerical Problems</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Combined counters row on mobile */}
                        <div className="grid grid-cols-2 md:contents gap-3 w-full">
                          {/* No. of Questions counter controls */}
                          <div className="flex flex-col gap-1 w-full md:block">
                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider md:hidden pl-1">No. of Questions</label>
                            <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-2 h-9">
                              <button
                                type="button"
                                onClick={() => handleDecrementCount(index)}
                                className="p-1 hover:bg-slate-50 text-slate-500 rounded"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-bold text-slate-800">{config.count}</span>
                              <button
                                type="button"
                                onClick={() => handleIncrementCount(index)}
                                className="p-1 hover:bg-slate-50 text-slate-500 rounded"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          {/* Marks counter controls */}
                          <div className="flex flex-col gap-1 w-full md:block">
                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider md:hidden pl-1">Marks</label>
                            <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-2 h-9">
                              <button
                                type="button"
                                onClick={() => handleDecrementMarks(index)}
                                className="p-1 hover:bg-slate-50 text-slate-500 rounded"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-bold text-slate-800">{config.marksPerQuestion}</span>
                              <button
                                type="button"
                                onClick={() => handleIncrementMarks(index)}
                                className="p-1 hover:bg-slate-50 text-slate-500 rounded"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Row and Summary bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-3">
                    <button
                      type="button"
                      onClick={handleAddConfig}
                      className="text-xs font-bold text-slate-800 hover:text-slate-900 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      <Plus className="h-4 w-4 bg-slate-900 text-white rounded-full p-0.5" />
                      Add Question Type
                    </button>

                    <div className="text-right text-xs font-bold text-slate-500 uppercase tracking-wider flex flex-col gap-0.5 sm:items-end">
                      <span>Total Questions : <span className="text-slate-950 font-black">{totalQuestions}</span></span>
                      <span>Total Marks : <span className="text-slate-950 font-black">{totalMarks}</span></span>
                    </div>
                  </div>
                </div>

                {/* Additional Instructions */}
                <div className="space-y-1.5 mt-4">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Additional Information (For better output)</label>
                  <Textarea
                    placeholder="e.g. Generate a question paper for 3 hour exam duration..."
                    value={additionalInstructions}
                    onChange={(e) => setAdditionalInstructions(e.target.value)}
                    className="min-h-[90px] border-slate-200 rounded-xl text-sm"
                    maxLength={2000}
                  />
                </div>

                {/* Submit / Nav controls */}
                <div className="flex justify-between items-center pt-6 border-t border-slate-50 mt-8">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-slate-700 hover:bg-slate-50 border border-slate-200 rounded-full py-2 px-6 transition-all font-bold text-xs tracking-wider uppercase"
                  >
                    Previous
                  </button>
                  <button
                    type="submit"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="bg-slate-950 text-white rounded-full py-2.5 px-8 hover:bg-slate-900 transition-all font-bold text-xs tracking-wider uppercase shadow-md flex items-center gap-1.5"
                  >
                    {submitting ? 'Creating job...' : 'Next'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
