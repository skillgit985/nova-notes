export interface Note {
  id: string;
  title: string;
  content: string;
  category: Category;
  tags: string[];
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export type Category = 'Personal' | 'Work' | 'Ideas' | 'Journal';

export const CATEGORIES: Category[] = ['Personal', 'Work', 'Ideas', 'Journal'];

export type ViewMode = 'list' | 'edit';

export interface AIState {
  isLoading: boolean;
  error: string | null;
  suggestion: string | null;
}
