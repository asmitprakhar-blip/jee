export type Subject = 'Physics' | 'Chemistry' | 'Mathematics';

export interface Chapter {
  id: string;
  name: string;
  subject: Subject;
  priority: boolean; // Mark weak chapters
  phase?: string; // e.g. 'Priority A'
  weightage?: number; // e.g. 7.4
}

// Key structure for local storage:
// progress_{chapterId}_{year} -> boolean
// progress_{chapterId}_revised -> boolean
// notes_{chapterId} -> string
// priority_{chapterId} -> boolean

export interface SubjectData {
  subject: Subject;
  chapters: Chapter[];
}

export interface ChannelSettings {
  id: string;
  name: string;
  urlBase: string; // Used to search or route
  isPrimary: boolean;
}
