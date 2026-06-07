'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  AlertCircle, 
  RefreshCw, 
  Sparkles, 
  Bell, 
  ChevronDown,
  Trash2,
  Menu
} from 'lucide-react';

import Sidebar from '@/components/Sidebar';
import ProgressDisplay from '@/components/ProgressDisplay';
import GeneratedPaperView from '@/components/GeneratedPaperView';
import { useAssignmentStore } from '@/store/assignmentStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export default function AssignmentDetail() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const {
    currentAssignment,
    fetchAssignment,
    connectWebSocket,
    disconnectWebSocket,
    wsStatus,
    generationProgress,
    progressMessage,
    error,
    createAssignment,
    resetProgress,
    setMobileSidebarOpen,
  } = useAssignmentStore();

  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isConnectedRef = useRef(false);

  const handleDelete = async () => {
    if (!id) return;
    try {
      setDeleting(true);
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${API_URL}/api/assignments/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        router.push('/');
      }
    } catch (err) {
      console.error('Failed to delete assignment:', err);
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      setLoading(true);
      resetProgress();
      await fetchAssignment(id);
      setLoading(false);
    }
    loadData();
  }, [id, fetchAssignment, resetProgress]);

  // Handle WebSocket connection based on status
  useEffect(() => {
    if (!currentAssignment || loading) return;

    const shouldConnect =
      currentAssignment.status === 'pending' || currentAssignment.status === 'processing';

    if (shouldConnect && !isConnectedRef.current) {
      isConnectedRef.current = true;
      connectWebSocket(id);
    }

    return () => {
      if (isConnectedRef.current) {
        disconnectWebSocket();
        isConnectedRef.current = false;
      }
    };
  }, [currentAssignment, loading, id, connectWebSocket, disconnectWebSocket]);

  const handleRegenerate = async () => {
    if (!currentAssignment) return;
    try {
      setRegenerating(true);
      resetProgress();
      
      // Post the same input to create a new assignment
      const newId = await createAssignment(currentAssignment.input);
      
      // Connect WebSocket for the new ID
      connectWebSocket(newId);
      
      // Redirect to the new ID page
      router.push(`/assignments/${newId}`);
    } catch (err) {
      console.error('Failed to regenerate assignment:', err);
    } finally {
      setRegenerating(false);
    }
  };

  const handleRetry = () => {
    if (id) {
      isConnectedRef.current = false;
      fetchAssignment(id);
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
              onClick={() => router.push('/')}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm font-semibold">
              <span className="text-slate-400">Assignment Output</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-slate-700 hidden sm:inline">View generated academic paper blueprint</span>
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

        {/* Content Canvas */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto max-w-4xl w-full mx-auto">
          {loading ? (
            /* Loading Details Skeleton */
            <div className="space-y-6 animate-pulse mt-8">
              <div className="h-10 bg-slate-200 rounded-lg w-1/3"></div>
              <div className="h-[400px] bg-slate-100 rounded-xl border border-slate-200"></div>
            </div>
          ) : !currentAssignment ? (
            /* Assignment Not Found State */
            <Card className="glass-card max-w-md mx-auto my-12 border-slate-100 text-center">
              <CardHeader>
                <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-2" />
                <CardTitle className="text-lg font-bold">Assessment Not Found</CardTitle>
                <CardDescription>
                  The requested assessment does not exist or has been deleted.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Please check the ID and try again, or navigate back to the dashboard.
                </p>
              </CardContent>
              <CardFooter className="justify-center">
                <Link href="/">
                  <Button>Go to Dashboard</Button>
                </Link>
              </CardFooter>
            </Card>
          ) : currentAssignment.status === 'pending' || currentAssignment.status === 'processing' ? (
            /* Progress State */
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
              <ProgressDisplay progress={generationProgress} message={progressMessage} />
              <div className="text-xs text-slate-400 flex items-center gap-2 mt-4 font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${wsStatus === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${wsStatus === 'connected' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                </span>
                <span>WebSocket: {wsStatus}</span>
              </div>
            </div>
          ) : currentAssignment.status === 'failed' ? (
            /* Failed Generation State */
            <Card className="glass-card max-w-md mx-auto my-12 border-rose-100 text-center">
              <CardHeader>
                <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-2" />
                <CardTitle className="text-lg font-bold text-rose-600">Generation Failed</CardTitle>
                <CardDescription>
                  An error occurred during the assessment generation process.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-rose-50 p-3 rounded-lg border border-rose-100 text-xs text-left font-mono overflow-auto max-h-[120px] mb-4 text-rose-700">
                  {currentAssignment.error || error || 'Unknown processing error'}
                </div>
                <p className="text-xs text-slate-400 font-semibold">
                  This is usually due to temporary API rate limits or issues parsing reference material.
                </p>
              </CardContent>
              <CardFooter className="justify-center gap-3 flex-wrap">
                <Button variant="outline" onClick={handleRetry} className="gap-2 border-slate-200" disabled={deleting || regenerating}>
                  <RefreshCw className="h-4 w-4" />
                  Retry Connection
                </Button>
                <Button onClick={handleRegenerate} disabled={deleting || regenerating} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-md">
                  <Sparkles className="h-4 w-4" />
                  Re-Generate Paper
                </Button>
                <Button onClick={handleDelete} disabled={deleting || regenerating} className="gap-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold shadow-md">
                  <Trash2 className="h-4 w-4" />
                  {deleting ? 'Deleting...' : 'Delete Assignment'}
                </Button>
              </CardFooter>
            </Card>
          ) : currentAssignment.status === 'completed' && currentAssignment.result ? (
            /* Completed State - Paper Display matching Figma Output exactly */
            <GeneratedPaperView
              paper={currentAssignment.result}
              onRegenerate={handleRegenerate}
              isRegenerating={regenerating}
            />
          ) : (
            /* Inconsistent state fallback */
            <div className="text-center p-12 bg-white rounded-2xl border border-slate-100">
              <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-2" />
              <p className="font-semibold text-slate-600">Loading paper data...</p>
              <Button onClick={handleRetry} className="mt-4">
                Reload
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
