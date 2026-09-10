export type SectionKey =
  | 'schoolInfo'
  | 'academicInfo'
  | 'departments'
  | 'teachers'
  | 'timetable'
  | 'rules'
  | 'achievements'
  | 'events'
  | 'contact'
  | 'faqs';

export interface SchoolInfo {
  schoolName: string;
  logoUrl: string;
  establishedYear: string;
  principal: string;
  mission: string;
  vision: string;
  description: string;
  schoolTiming: string;
  assemblyTime: string;
  uniform: string;
  mobilePhonePolicy: string;
}

export interface AcademicInfo {
  title: string;
  description: string;
  subjects: string[];
  admissions: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
}

export interface Teacher {
  id: string;
  name: string;
  photoUrl: string;
  subject: string;
  department: string;
  qualification: string;
  experience: string;
  achievements: string;
}

export interface TimetableItem {
  id: string;
  day: string;
  time: string;
  subject: string;
}

export interface Rule {
  id: string;
  title: string;
  description: string;
  order: number;
}

export interface Achievement {
  id: string;
  title: string;
  date: string;
  description: string;
  imageUrl: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  description: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
}

export interface Faq {
  id: string;
  category: string;
  question: string;
  answer: string;
  status: 'draft' | 'published';
  updatedAt: string;
}

export interface SchoolContent {
  schoolInfo: SchoolInfo;
  academicInfo: AcademicInfo;
  departments: Department[];
  teachers: Teacher[];
  timetable: TimetableItem[];
  rules: Rule[];
  achievements: Achievement[];
  events: SchoolEvent[];
  contact: ContactInfo;
  faqs: Faq[];
}

export interface ContentSnapshot {
  schoolSlug: string;
  version: number;
  updatedAt: string;
  content: SchoolContent;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  source?: 'local' | 'ai' | 'fallback';
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export interface UserSettings {
  voiceResponses: boolean;
  speechSpeed: SpeechSpeed;
}

export interface AnswerResult {
  answer: string;
  source: 'local' | 'ai' | 'fallback';
}

export type AppScreen =
  | 'home'
  | 'chat'
  | 'voice'
  | 'about'
  | 'academic'
  | 'timetable'
  | 'teachers'
  | 'rules'
  | 'achievements'
  | 'contact'
  | 'history'
  | 'settings'
  | 'adminLogin'
  | 'adminDashboard'
  | 'adminEditor'
  | 'adminPreview';
