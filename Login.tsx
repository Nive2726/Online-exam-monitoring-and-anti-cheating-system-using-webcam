import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { User, School, ShieldCheck } from 'lucide-react';

export default function Login() {
    const [activeTab, setActiveTab] = useState<UserRole>('student');
    const [userid, setUserid] = useState('');
    const [username, setUsername] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!userid || !username) return;

        login(userid, username, activeTab);

        if (activeTab === 'student') {
            navigate('/student/dashboard');
        } else {
            navigate('/teacher/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                {/* Header */}
                <div className="bg-indigo-600 p-8 text-center text-white">
                    <div className="flex justify-center mb-4">
                        <ShieldCheck size={48} />
                    </div>
                    <h1 className="text-3xl font-bold mb-2">ExamGuard AI</h1>
                    <p className="opacity-90">Secure Online Examination System</p>
                </div>

                {/* Tab Switcher */}
                <div className="flex border-b border-gray-100">
                    <button
                        onClick={() => setActiveTab('student')}
                        className={`flex-1 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2
              ${activeTab === 'student' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <User size={18} />
                        Student Login
                    </button>
                    <button
                        onClick={() => setActiveTab('teacher')}
                        className={`flex-1 py-4 text-sm font-medium transition-colors flex items-center justify-center gap-2
              ${activeTab === 'teacher' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <School size={18} />
                        Teacher Login
                    </button>
                </div>

                {/* Login Form */}
                <div className="p-8">
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label htmlFor="userid" className="block text-sm font-medium text-gray-700 mb-1">
                                {activeTab === 'student' ? 'Student ID' : 'Faculty ID'}
                            </label>
                            <input
                                type="text"
                                id="userid"
                                value={userid}
                                onChange={(e) => setUserid(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                placeholder={activeTab === 'student' ? 'e.g., STU123456' : 'e.g., FAC987654'}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                                Full Name
                            </label>
                            <input
                                type="text"
                                id="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                placeholder="Enter your full name"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-indigo-200"
                        >
                            Sign In as {activeTab === 'student' ? 'Student' : 'Teacher'}
                        </button>

                        <div className="text-center text-xs text-gray-400 mt-4">
                            * This is a simulation. Use any ID to login.
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
