import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Assignment, AssignmentInput, WSMessage, GeneratedPaper } from '@vedaai/shared';

interface AssignmentStoreState {
  assignments: Assignment[];
  currentAssignment: Assignment | null;
  wsStatus: 'connected' | 'disconnected' | 'connecting';
  generationProgress: number;
  progressMessage: string;
  error: string | null;
  isMobileSidebarOpen: boolean;
}

interface AssignmentStoreActions {
  createAssignment: (input: AssignmentInput) => Promise<string>;
  fetchAssignments: () => Promise<void>;
  fetchAssignment: (id: string) => Promise<void>;
  connectWebSocket: (assignmentId: string) => void;
  disconnectWebSocket: () => void;
  resetProgress: () => void;
  setMobileSidebarOpen: (isOpen: boolean) => void;
}

type AssignmentStore = AssignmentStoreState & AssignmentStoreActions;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000';

let socket: WebSocket | null = null;

export const useAssignmentStore = create<AssignmentStore>()(
  immer((set, get) => ({
    // State
    assignments: [],
    currentAssignment: null,
    wsStatus: 'disconnected',
    generationProgress: 0,
    progressMessage: '',
    error: null,
    isMobileSidebarOpen: false,

    // Actions
    createAssignment: async (input: AssignmentInput) => {
      try {
        set((state) => {
          state.error = null;
        });

        const response = await fetch(`${API_URL}/api/assignments`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(input),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || 'Failed to create assignment');
        }

        const data = await response.json();
        return data.assignmentId;
      } catch (err: any) {
        set((state) => {
          state.error = err.message || 'An error occurred';
        });
        throw err;
      }
    },

    fetchAssignments: async () => {
      try {
        const response = await fetch(`${API_URL}/api/assignments`);
        if (!response.ok) {
          throw new Error('Failed to fetch assignments');
        }
        const data = await response.json();
        set((state) => {
          state.assignments = data;
        });
      } catch (err: any) {
        set((state) => {
          state.error = err.message || 'Failed to load assignments';
        });
      }
    },

    fetchAssignment: async (id: string) => {
      try {
        set((state) => {
          state.error = null;
        });
        const response = await fetch(`${API_URL}/api/assignments/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch assignment details');
        }
        const data = await response.json();
        set((state) => {
          state.currentAssignment = data;
          if (data.status === 'completed' && data.result) {
            state.generationProgress = 100;
          } else if (data.status === 'failed') {
            state.error = data.error || 'Generation failed';
          }
        });
      } catch (err: any) {
        set((state) => {
          state.error = err.message || 'Failed to load assignment';
        });
      }
    },

    connectWebSocket: (assignmentId: string) => {
      // Disconnect existing socket first
      if (socket) {
        socket.close();
      }

      set((state) => {
        state.wsStatus = 'connecting';
        state.error = null;
      });

      try {
        const wsUrl = `${WS_URL}/ws?assignmentId=${assignmentId}`;
        socket = new WebSocket(wsUrl);

        socket.onopen = () => {
          set((state) => {
            state.wsStatus = 'connected';
          });
        };

        socket.onmessage = (event) => {
          try {
            const data: WSMessage = JSON.parse(event.data);
            
            // Check if this message is for our current assignment
            if (data.assignmentId !== assignmentId) return;

            set((state) => {
              switch (data.type) {
                case 'JOB_STARTED':
                  state.generationProgress = 10;
                  state.progressMessage = data.message;
                  if (state.currentAssignment) {
                    state.currentAssignment.status = 'processing';
                  }
                  break;

                case 'JOB_PROGRESS':
                  state.generationProgress = data.progress;
                  state.progressMessage = data.message;
                  if (state.currentAssignment) {
                    state.currentAssignment.status = 'processing';
                  }
                  break;

                case 'JOB_COMPLETED':
                  state.generationProgress = 100;
                  state.progressMessage = 'Paper generated successfully!';
                  if (state.currentAssignment) {
                    state.currentAssignment.status = 'completed';
                    state.currentAssignment.result = data.paper;
                  }
                  // Update in the list as well if it exists
                  const idx = state.assignments.findIndex((a) => a.id === assignmentId);
                  if (idx !== -1) {
                    state.assignments[idx].status = 'completed';
                    state.assignments[idx].result = data.paper;
                  }
                  break;

                case 'JOB_FAILED':
                  state.generationProgress = 0;
                  state.progressMessage = '';
                  state.error = data.error;
                  if (state.currentAssignment) {
                    state.currentAssignment.status = 'failed';
                    state.currentAssignment.error = data.error;
                  }
                  const failedIdx = state.assignments.findIndex((a) => a.id === assignmentId);
                  if (failedIdx !== -1) {
                    state.assignments[failedIdx].status = 'failed';
                    state.assignments[failedIdx].error = data.error;
                  }
                  break;
              }
            });
          } catch (e) {
            console.error('Error parsing WS message:', e);
          }
        };

        socket.onclose = () => {
          set((state) => {
            state.wsStatus = 'disconnected';
          });
        };

        socket.onerror = () => {
          set((state) => {
            state.wsStatus = 'disconnected';
            state.error = 'WebSocket connection error';
          });
        };
      } catch (err: any) {
        set((state) => {
          state.wsStatus = 'disconnected';
          state.error = err.message || 'Failed to connect WebSocket';
        });
      }
    },

    disconnectWebSocket: () => {
      if (socket) {
        socket.close();
        socket = null;
      }
      set((state) => {
        state.wsStatus = 'disconnected';
      });
    },

    resetProgress: () => {
      set((state) => {
        state.generationProgress = 0;
        state.progressMessage = '';
        state.error = null;
      });
    },

    setMobileSidebarOpen: (isOpen: boolean) => {
      set((state) => {
        state.isMobileSidebarOpen = isOpen;
      });
    },
  }))
);
