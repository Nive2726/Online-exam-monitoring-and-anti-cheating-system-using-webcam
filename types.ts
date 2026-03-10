export type UserRole = 'student' | 'teacher';

export interface User {
    id: string;
    name: string;
    role: UserRole;
    faceEncoding?: string; // Base64 string of the face image
}

export interface ExamAttempt {
    id: string;
    studentId: string;
    studentName: string;
    examId: string;
    startTime: number;
    endTime?: number;
    screenshots: {
        screen: string;
        webcam: string;
        timestamp: number;
        reason?: 'interval' | 'motion' | 'tab_switch' | 'fullscreen_exit' | 'navigation' | 'init' | 'manual';
    }[];
    logs: ExamLog[];
    score?: number; // For now, just a placeholder
    aiAnalysis?: string;
    cheatingProbability?: number; // 0-100
    livesRemaining?: number;
}

export interface ExamLog {
    timestamp: number;
    type: 'tab_switch' | 'fullscreen_exit' | 'face_missing' | 'multiple_faces' | 'info';
    message: string;
}

export interface Question {
    id: string;
    text: string;
    options: string[];
    correctAnswer: number;
}

export interface MockTest {
    id: string;
    title: string;
    duration: number; // in minutes
    questions: Question[];
}
