import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StorageService, MOCK_TESTS } from '../../services/storage';
import type { ExamAttempt } from '../../types';
import { Search, Eye, AlertTriangle, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

export default function TeacherDashboard() {
    const navigate = useNavigate();
    const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        // Reload every time we visit
        setAttempts(StorageService.getAttempts().sort((a, b) => b.startTime - a.startTime));
    }, []);

    const getTestTitle = (id: string) => MOCK_TESTS.find(t => t.id === id)?.title || id;

    const filteredAttempts = attempts.filter(a =>
        a.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.studentId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Student Attempts</h1>
                    <p className="text-gray-500">Monitor recent exam submissions and AI analysis.</p>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                <Search className="text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by student name or ID..."
                    className="flex-1 outline-none text-gray-700"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-sm font-medium">
                        <tr>
                            <th className="p-4">Student</th>
                            <th className="p-4">Exam</th>
                            <th className="p-4">Time</th>
                            <th className="p-4">Score</th>
                            <th className="p-4">AI Verdict</th>
                            <th className="p-4">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredAttempts.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-gray-400">
                                    No attempts found.
                                </td>
                            </tr>
                        ) : filteredAttempts.map((attempt) => (
                            <tr key={attempt.id} className="hover:bg-indigo-50/30 transition-colors">
                                <td className="p-4">
                                    <div className="font-medium text-gray-900">{attempt.studentName}</div>
                                    <div className="text-xs text-gray-500 font-mono">{attempt.studentId}</div>
                                </td>
                                <td className="p-4 text-gray-700">
                                    {getTestTitle(attempt.examId)}
                                </td>
                                <td className="p-4 text-sm text-gray-500">
                                    {new Date(attempt.startTime).toLocaleString()}
                                </td>
                                <td className="p-4 font-bold text-gray-700">
                                    {attempt.score}
                                </td>
                                <td className="p-4">
                                    <div className={clsx(
                                        "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold",
                                        (attempt.cheatingProbability || 0) > 40 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                                    )}>
                                        {(attempt.cheatingProbability || 0) > 40 ? <AlertTriangle size={14} /> : <CheckCircle size={14} />}
                                        {(attempt.cheatingProbability || 0)}% Suspicion
                                    </div>
                                </td>
                                <td className="p-4">
                                    <button
                                        onClick={() => navigate(`/teacher/report/${attempt.id}`)}
                                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                        title="View Report"
                                    >
                                        <Eye size={20} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
