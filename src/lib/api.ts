import type { Assignment, AssignmentInput, GeneratedPaper } from '@vedaai/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function createAssignment(input: AssignmentInput): Promise<{ assignmentId: string; jobId: string }> {
  const response = await fetch(`${API_URL}/api/assignments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to create assignment');
  }

  return response.json();
}

export async function fetchAssignments(): Promise<Assignment[]> {
  const response = await fetch(`${API_URL}/api/assignments`);
  if (!response.ok) {
    throw new Error('Failed to fetch assignments');
  }
  return response.json();
}

export async function fetchAssignment(id: string): Promise<Assignment> {
  const response = await fetch(`${API_URL}/api/assignments/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch assignment details');
  }
  return response.json();
}

export function getPdfDownloadUrl(paperId: string): string {
  return `${API_URL}/api/papers/${paperId}/download`;
}
