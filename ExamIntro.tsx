import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_TESTS } from '../../services/storage';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, Monitor, Camera, Mic, Expand } from 'lucide-react';

export default function ExamIntro() {
    const { examId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [agreed, setAgreed] = useState(false);

    const test = MOCK_TESTS.find((t) => t.id === examId);

    if (!test) return <div>Test not found</div>;

    const handleStart = async () => {
        if (!agreed) return;

        // Request Fullscreen
        try {
            await document.documentElement.requestFullscreen();
            navigate(`/student/exam/${examId}/session`);
        } catch (err) {
            alert('Fullscreen is required to take this exam.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden">
                <div className="bg-amber-500 p-6 text-white text-center">
                    <AlertTriangle className="mx-auto h-12 w-12 mb-2" />
                    <h1 className="text-2xl font-bold">Exam Environment Rules</h1>
                    <p className="opacity-90">Strict proctoring is active</p>
                </div>

                <div className="p-8 space-y-6">
                    <div className="space-y-4 text-gray-700">
                        <p className="font-medium text-lg text-center">
                            You are about to start: <span className="text-indigo-600 font-bold">{test.title}</span>
                        </p>

                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
                            <h3 className="font-semibold flex items-center gap-2">
                                <Monitor size={18} /> System Requirements:
                            </h3>
                            <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                                <li>Fullscreen mode will be enforced. Exiting fullscreen may terminate your exam.</li>
                                <li>Tab switching is tracked. You have a limited number of "Lives".</li>
                                <li>Your webcam will be active throughout the session.</li>
                                <li>Screenshots will be captured randomly for AI analysis.</li>
                            </ul>
                        </div>

                        <div className="flex items-center gap-4 py-4 justify-center">
                            <div className="flex flex-col items-center gap-2 text-sm text-gray-500">
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                    <Camera size={24} />
                                </div>
                                Camera On
                            </div>
                            <div className="flex flex-col items-center gap-2 text-sm text-gray-500">
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                    <Mic size={24} />
                                </div>
                                Mic On
                            </div>
                            <div className="flex flex-col items-center gap-2 text-sm text-gray-500">
                                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                                    <Expand size={24} />
                                </div>
                                Fullscreen
                            </div>
                        </div>

                        {!user?.faceEncoding && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm text-center">
                                ⚠️ You have not registered your face yet. Go to Settings to setup your profile.
                            </div>
                        )}
                    </div>

                    <div className="border-t pt-6">
                        <label className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50">
                            <div className="relative flex items-center">
                                <input
                                    type="checkbox"
                                    className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    disabled={!user?.faceEncoding}
                                />
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                                I understand the rules and consent to video/screen monitoring.
                            </span>
                        </label>
                    </div>

                    <button
                        onClick={handleStart}
                        disabled={!agreed || !user?.faceEncoding}
                        className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all
                    ${agreed && user?.faceEncoding
                                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 cursor-pointer'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                    >
                        Enter Exam Mode
                    </button>
                </div>
            </div>
        </div>
    );
}
