'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Bell, 
  Search, 
  ChevronDown, 
  MoreVertical, 
  Plus, 
  ArrowLeft,
  Loader2,
  Trash2,
  Eye,
  Menu
} from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import { useAssignmentStore } from '@/store/assignmentStore';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

export default function Dashboard() {
  const { assignments, fetchAssignments, error, setMobileSidebarOpen } = useAssignmentStore();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      await fetchAssignments();
      setLoading(false);
    }
    loadData();
  }, [fetchAssignments]);

  const handleDeleteAssignment = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setDeletingId(id);
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${API_URL}/api/assignments/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        await fetchAssignments();
      }
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredAssignments = assignments.filter((assignment) =>
    assignment.input.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    assignment.input.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex bg-[#F3F4F6] min-h-screen text-slate-800 font-sans">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Main Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-8 sticky top-0 z-20 shrink-0 shadow-sm">
          {/* Breadcrumbs / Menu Trigger */}
          <div className="flex items-center gap-3">
            {/* Hamburger menu for mobile */}
            <button 
              onClick={() => setMobileSidebarOpen(true)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 md:hidden transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button 
              onClick={() => router.push('/')}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors hidden md:block"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm font-semibold">
              <span className="text-slate-400">Assignments</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-slate-700 hidden sm:inline">Manage and create assignments for your classes</span>
            </div>
          </div>

          {/* Top Right Control icons */}
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-full hover:bg-slate-100 text-slate-600 transition-all relative">
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-500 rounded-full border border-white"></span>
            </button>
            
            {/* User Profile dropdown */}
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

        {/* Content Canvas */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {loading ? (
            /* Loading State */
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
              <Loader2 className="h-8 w-8 text-slate-900 animate-spin" />
              <p className="text-sm text-slate-400 font-semibold">Loading assignments...</p>
            </div>
          ) : error ? (
            /* Error state */
            <div className="text-center p-8 bg-white border border-rose-100 shadow-lg rounded-2xl max-w-md mx-auto text-rose-600 mt-12">
              <p className="font-bold mb-1">Failed to load assessments</p>
              <p className="text-sm opacity-90">{error}</p>
            </div>
          ) : assignments.length === 0 ? (
            /* Empty State matching Figma Mockup */
            <div className="flex flex-col items-center justify-center text-center p-12 bg-white border border-slate-100 shadow-md rounded-2xl max-w-4xl mx-auto min-h-[70vh]">
              {/* Specific Figma Empty State Illustration */}
              <div className="relative w-48 h-48 mb-6 flex items-center justify-center">
                {/* Custom SVG Document + Magnifying Glass + Red X */}
                <svg width="180" height="180" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Decorative Sparkles */}
                  <path d="M28 62L32 66L28 70L24 66L28 62Z" fill="#93C5FD" />
                  <path d="M80 148L83 151L80 154L77 151L80 148Z" fill="#93C5FD" />
                  <path d="M152 40L154 42L152 44L150 42L152 40Z" fill="#93C5FD" />
                  
                  {/* Background curves */}
                  <path d="M48 50C48 50 36 68 40 85" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />
                  <path d="M136 100C136 100 146 112 140 125" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 4" />

                  {/* Document */}
                  <rect x="58" y="32" width="64" height="84" rx="8" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2.5" />
                  <line x1="72" y1="52" x2="108" y2="52" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
                  <line x1="72" y1="64" x2="108" y2="64" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
                  <line x1="72" y1="76" x2="96" y2="76" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
                  
                  {/* Red Circle with X in center of document */}
                  <circle cx="90" cy="94" r="16" fill="#FEE2E2" />
                  <path d="M84 88L96 100" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M96 88L84 100" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />

                  {/* Magnifying Glass */}
                  <g filter="url(#shadow)">
                    <circle cx="106" cy="110" r="22" stroke="#94A3B8" strokeWidth="3" fill="none" />
                    <line x1="121" y1="125" x2="138" y2="142" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" />
                  </g>
                  
                  <defs>
                    <filter id="shadow" x="80" y="85" width="65" height="65" filterUnits="userSpaceOnUse">
                      <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.08" />
                    </filter>
                  </defs>
                </svg>
              </div>

              <h3 className="text-xl font-extrabold text-slate-800 mb-2">No assignments yet</h3>
              <p className="text-sm text-slate-400 max-w-md mb-8 leading-relaxed">
                Create your first assignment to start collecting and grading student submissions. You can set up rubrics, define marking criteria, and let AI assist with grading.
              </p>
              
              <button 
                onClick={() => router.push('/assignments/new')}
                className="bg-slate-950 text-white rounded-full py-3 px-8 hover:bg-slate-900 transition-all font-bold text-xs tracking-wider uppercase shadow-lg shadow-slate-950/10 hover:translate-y-[-1px] active:translate-y-0"
              >
                + Create Your First Assignment
              </button>
            </div>
          ) : (
            /* Filled State matching Figma mockup */
            <div className="flex flex-col gap-6">
              {/* Filter controls row */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Filter By</span>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex items-center justify-center gap-1.5 text-xs border border-slate-200 rounded-lg px-3 py-1.5 h-9 bg-white hover:bg-slate-50 font-semibold transition-all">
                      All Subjects <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem>All Subjects</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search Assignment"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-9 text-sm border-slate-200 rounded-lg bg-slate-50/50"
                  />
                </div>
              </div>

              {/* Grid Layout matching Figma Card design */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    onClick={() => router.push(`/assignments/${assignment.id}`)}
                    className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 hover:shadow-md transition-all hover:scale-[1.005] cursor-pointer flex flex-col justify-between min-h-[180px] relative group"
                  >
                    <div>
                      {/* Top Header info */}
                      <div className="flex items-start justify-between mb-4">
                        <StatusBadge status={assignment.status} />
                        
                        {/* More Action Menu */}
                        <DropdownMenu>
                          <DropdownMenuTrigger 
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center justify-center h-8 w-8 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                          >
                            <MoreVertical className="h-4.5 w-4.5" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => router.push(`/assignments/${assignment.id}`)}>
                              <Eye className="mr-2 h-4 w-4 text-slate-500" />
                              View Assignment
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-rose-600 focus:bg-rose-50"
                              onClick={(e) => handleDeleteAssignment(assignment.id, e)}
                              disabled={deletingId === assignment.id}
                            >
                              <Trash2 className="mr-2 h-4 w-4 text-rose-500" />
                              {deletingId === assignment.id ? 'Deleting...' : 'Delete'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Card Title */}
                      <h3 className="font-bold text-slate-800 text-lg mb-1 leading-snug truncate group-hover:text-primary transition-colors">
                        {assignment.input.title}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                        {assignment.input.subject}
                      </p>
                    </div>

                    {/* Metadata dates */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50 text-[11px] font-semibold text-slate-500">
                      <span>
                        Assigned on : <span className="text-slate-800 font-bold">{formatDate(assignment.createdAt)}</span>
                      </span>
                      <span>
                        Due : <span className="text-slate-800 font-bold">{formatDate(assignment.input.dueDate)}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Floating + Add Assignment button */}
              <div className="fixed bottom-8 right-8 z-30 sm:relative sm:bottom-0 sm:right-0 sm:flex sm:justify-center mt-6">
                <button
                  onClick={() => router.push('/assignments/new')}
                  className="bg-slate-950 text-white rounded-full py-3 px-6 hover:bg-slate-900 transition-all font-bold text-xs tracking-wider uppercase shadow-xl shadow-slate-950/20 hover:scale-105 active:scale-100 flex items-center gap-2"
                >
                  <Plus className="h-4.5 w-4.5" />
                  Create Assignment
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
