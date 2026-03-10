import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StorageService } from '../../services/storage';
import type { ExamAttempt, User } from '../../types';
import { ArrowLeft, AlertTriangle, Clock, Target, FileText, Image as ImageIcon } from 'lucide-react';
import clsx from 'clsx';

export default function StudentReport() {
    const { attemptId } = useParams();
    const navigate = useNavigate();
    const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
    const [studentRef, setStudentRef] = useState<User | undefined>(undefined);

    useEffect(() => {
        if (attemptId) {
            const allAttempts = StorageService.getAttempts();
            const found = allAttempts.find(a => a.id === attemptId);
            setAttempt(found || null);
            if (found) {
                setStudentRef(StorageService.getUser(found.studentId));
            }
        }
    }, [attemptId]);

    if (!attempt) return (
        <div className="p-8 text-center text-gray-500">Loading or Report Not Found...</div>
    );



    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Header */}
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors">
                <ArrowLeft size={20} /> Back to Dashboard
            </button>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Student Info & Stats */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{attempt.studentName}</h1>
                        <p className="text-gray-500 font-mono text-sm">{attempt.id}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-indigo-50 p-4 rounded-xl">
                            <div className="text-indigo-600 mb-1"><Target size={20} /></div>
                            <div className="text-2xl font-bold text-gray-900">{attempt.score}</div>
                            <div className="text-xs text-gray-500">Final Score</div>
                        </div>
                        <div className="bg-indigo-50 p-4 rounded-xl">
                            <div className="text-indigo-600 mb-1"><Clock size={20} /></div>
                            <div className="text-2xl font-bold text-gray-900">{attempt.livesRemaining}</div>
                            <div className="text-xs text-gray-500">Lives Remaining</div>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                            <ImageIcon size={18} /> Face Verification
                        </h3>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-1">Detailed Profile Image</p>
                                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                                    {studentRef?.faceEncoding ? (
                                        <img src={studentRef.faceEncoding} className="w-full h-full object-cover" alt="Registered Profile" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Ref Found</div>
                                    )}
                                </div>
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 mb-1">Latest Exam Snapshot</p>
                                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                                    {attempt.screenshots.length > 0 ? (
                                        <div className="relative w-full h-full">
                                            <img src={attempt.screenshots[attempt.screenshots.length - 1].screen} className="w-full h-full object-cover" alt="Exam Screen Snapshot" />
                                            <img src={attempt.screenshots[attempt.screenshots.length - 1].webcam} className="absolute bottom-2 right-2 w-1/4 h-1/4 object-cover border-2 border-white rounded shadow-sm" alt="Webcam" />
                                        </div>
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Snapshots</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* AI Analysis */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6">
                        <AlertTriangle className={attempt.cheatingProbability && attempt.cheatingProbability > 40 ? "text-red-500" : "text-green-500"} />
                        AI Proctor Analysis
                    </h3>

                    <div className="flex-1 bg-gray-50 rounded-xl p-6 border border-gray-100 mb-6">
                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                            {attempt.aiAnalysis || "No analysis generated."}
                        </p>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                        <div
                            className={`h-full ${attempt.cheatingProbability && attempt.cheatingProbability > 40 ? "bg-red-500" : "bg-green-500"}`}
                            style={{ width: `${attempt.cheatingProbability}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>Safe</span>
                        <span className="font-bold">Suspicion Score: {attempt.cheatingProbability}%</span>
                        <span>High Risk</span>
                    </div>
                </div>
            </div>

            {/* Screenshots Gallery */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-6">Evidence Gallery (Screen + Webcam)</h3>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                    {attempt.screenshots.map((shot, idx) => (
                        <div key={idx} className="space-y-2 bg-gray-50 p-3 rounded-xl border border-gray-200">
                            <div className="text-xs font-mono text-gray-500 mb-1 flex justify-between">
                                <span>Evidence #{idx + 1}</span>
                                <span>{new Date(shot.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="aspect-video bg-gray-200 rounded overflow-hidden relative group">
                                    <img src={shot.screen} alt="Screen" className="w-full h-full object-cover" />
                                    <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[10px] px-1 rounded">Screen</span>
                                </div>
                                <div className="aspect-video bg-gray-200 rounded overflow-hidden relative group">
                                    <img src={shot.webcam} alt="Webcam" className="w-full h-full object-cover" />
                                    <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[10px] px-1 rounded">Webcam</span>
                                </div>
                            </div>
                            {shot.reason && (
                                <div className="mt-1 text-center">
                                    <span className={clsx(
                                        "text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider",
                                        shot.reason === 'motion' && "bg-red-100 text-red-700",
                                        shot.reason === 'interval' && "bg-gray-100 text-gray-600",
                                        shot.reason === 'navigation' && "bg-blue-100 text-blue-700",
                                        (shot.reason === 'tab_switch' || shot.reason === 'fullscreen_exit') && "bg-amber-100 text-amber-800"
                                    )}>
                                        {shot.reason.replace('_', ' ')}
                                    </span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Detailed Logs */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText size={18} /> Detailed Event Log
                </h3>
                <div className="overflow-hidden border border-gray-200 rounded-lg">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500">
                            <tr>
                                <th className="p-3">Time</th>
                                <th className="p-3">Event Type</th>
                                <th className="p-3">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {attempt.logs.map((log, idx) => (
                                <tr key={idx} className={log.type === 'tab_switch' ? "bg-red-50/50" : ""}>
                                    <td className="p-3 font-mono text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</td>
                                    <td className="p-3 font-medium capitalize">{log.type.replace('_', ' ')}</td>
                                    <td className="p-3 text-gray-700">{log.message}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
