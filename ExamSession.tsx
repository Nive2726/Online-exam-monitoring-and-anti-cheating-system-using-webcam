import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';
import html2canvas from 'html2canvas';
import { MOCK_TESTS, StorageService } from '../../services/storage';
import { useAuth } from '../../context/AuthContext';
import { GeminiService } from '../../services/gemini';
import { AlertTriangle, Clock, Eye, AlertCircle, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import type { ExamLog } from '../../types';

export default function ExamSession() {
    const { examId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const test = MOCK_TESTS.find((t) => t.id === examId);
    const webcamRef = useRef<Webcam>(null);
    const lastFrameRef = useRef<ImageData | null>(null); // For motion detection

    // Exam State
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [timeLeft, setTimeLeft] = useState((test?.duration || 10) * 60);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isMonitoring, setIsMonitoring] = useState(true);

    // Refs for immediate synchronous checks in listeners
    const monitoringRef = useRef(true);
    const submittingRef = useRef(false);

    // Proctoring State
    const [lives, setLives] = useState(3);
    const [logs, setLogs] = useState<ExamLog[]>([]);
    const [screenshots, setScreenshots] = useState<{ screen: string; webcam: string; timestamp: number }[]>([]);
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [showStorageModal, setShowStorageModal] = useState(false);
    const [warningReason, setWarningReason] = useState("");

    // Refs for intervals to clear them on unmount
    const screenShotInterval = useRef<ReturnType<typeof setInterval> | null>(null);

    // --- Proctoring Logic ---

    const addLog = (type: ExamLog['type'], message: string) => {
        const log: ExamLog = { timestamp: Date.now(), type, message };
        setLogs(prev => [...prev, log]);
    };

    const lastCaptureTime = useRef(0);
    const captureEvidence = async (reason: 'interval' | 'motion' | 'tab_switch' | 'fullscreen_exit' | 'navigation' | 'init' | 'manual' = 'manual') => {
        if (submittingRef.current && reason !== 'manual') return;
        const now = Date.now();
        // Debounce only for motion to avoid spam (1s debounce)
        if (reason === 'motion' && now - lastCaptureTime.current < 1000) return;

        lastCaptureTime.current = now;

        try {
            // 1. Capture Webcam
            const webcamImage = webcamRef.current?.getScreenshot();

            // 2. Capture Screen
            const canvas = await html2canvas(document.body);
            const screenImage = canvas.toDataURL('image/jpeg', 0.5);

            if (webcamImage && screenImage) {
                setScreenshots(prev => [...prev, {
                    screen: screenImage,
                    webcam: webcamImage,
                    timestamp: now,
                    reason
                }]);
            }
        } catch (e) {
            console.error("Capture failed", e);
        }
    };

    const handleViolation = (reason: string) => {
        if (submittingRef.current || !monitoringRef.current) return;
        setLives(prev => {
            const newLives = Math.max(0, prev - 1);
            if (newLives > 0) {
                setWarningReason(reason);
                setShowWarningModal(true);
            }
            return newLives;
        });
        addLog('tab_switch', reason);
        captureEvidence(reason.includes('Fullscreen') ? 'fullscreen_exit' : 'tab_switch');
    };

    // Tab Switching / Visibility
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                handleViolation("User switched tabs or minimized window");
            }
        };

        const handleBlur = () => {
            if (document.visibilityState === 'visible') {
                handleViolation("Window lost focus (clicked outside)");
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
        };
    }, []);

    // Periodic Screenshots (Every 5s)
    useEffect(() => {
        screenShotInterval.current = setInterval(() => {
            captureEvidence('interval');
        }, 5000);

        return () => {
            if (screenShotInterval.current) clearInterval(screenShotInterval.current);
        };
    }, []);

    // Initial Capture
    useEffect(() => {
        captureEvidence('init');
    }, []);

    // Timer
    useEffect(() => {
        if (timeLeft <= 0) {
            finishExam();
            return;
        }
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    // Fullscreen Enforcement
    useEffect(() => {
        const handleFullscreenChange = () => {
            if (!document.fullscreenElement && lives > 0) {
                handleViolation("Exited Fullscreen Mode (ESC or F11 detected)");
            }
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange); // Safari/Old Chrome
        document.addEventListener('mozfullscreenchange', handleFullscreenChange); // Firefox
        document.addEventListener('MSFullscreenChange', handleFullscreenChange); // IE/Edge

        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
            document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
            document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
        };
    }, [lives]);

    // Motion Detection Loop (Check every 500ms)
    useEffect(() => {
        const checkMotion = () => {
            if (!webcamRef.current || !webcamRef.current.video) return;
            const video = webcamRef.current.video;
            if (video.readyState !== 4) return;

            const canvas = document.createElement('canvas');
            canvas.width = 300; // Low res for perf
            canvas.height = 200;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);

            if (lastFrameRef.current) {
                // Simple pixel diff
                const prev = lastFrameRef.current.data;
                const curr = currentFrame.data;
                let diffScore = 0;

                // Loop through pixels (step by 4 for speed, RGBA)
                for (let i = 0; i < curr.length; i += 16) { // Check every 4th pixel
                    if (Math.abs(curr[i] - prev[i]) > 30) diffScore++;
                }

                // Threshold logic: Reduced to > 100 pixels to be very sensitive
                if (diffScore > 100) {
                    console.log("Motion Detected!", diffScore);
                    captureEvidence('motion');
                }
            }

            lastFrameRef.current = currentFrame;
        };

        motionInterval.current = setInterval(checkMotion, 500); // 2 FPS check
        return () => {
            if (motionInterval.current) clearInterval(motionInterval.current);
        };
    }, []);

    // Secondary Check Loop (Backup)
    useEffect(() => {
        const checkFullscreen = setInterval(() => {
            if (!document.fullscreenElement && lives > 0) {
                // Double check if modal is not already open to avoid spamming
                if (!showWarningModal) {
                    handleViolation("Exited Fullscreen Mode");
                }
            }
        }, 2000); // Check more frequently 
        return () => clearInterval(checkFullscreen);
    }, [lives, showWarningModal]);


    const handleOptionSelect = (qId: string, optionIdx: number) => {
        setAnswers(prev => ({ ...prev, [qId]: optionIdx }));
    };

    const motionInterval = useRef<ReturnType<typeof setInterval> | null>(null);

    const stopMonitoring = () => {
        setIsMonitoring(false);
        monitoringRef.current = false;
        if (screenShotInterval.current) clearInterval(screenShotInterval.current);
        if (motionInterval.current) clearInterval(motionInterval.current);
    };

    const finishExam = async () => {
        if (submittingRef.current) return;
        submittingRef.current = true;
        setIsSubmitting(true);
        stopMonitoring();

        // 4. Exit Fullscreen Immediately (Before final capture to be safe, or after)
        if (document.fullscreenElement) {
            await document.exitFullscreen().catch(() => { });
        }

        // Final Screenshot
        await captureEvidence('manual');

        // 1. Calculate Score (Local simple grading)
        let score = 0;
        test?.questions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) score++;
        });

        // 3. Save to Storage (Preliminary)
        const attemptBase = {
            id: Date.now().toString(),
            studentId: user?.id || 'unknown',
            studentName: user?.name || 'Unknown',
            examId: examId || 'unknown',
            startTime: Date.now() - ((test?.duration || 0) * 60 - timeLeft) * 1000,
            endTime: Date.now(),
            screenshots,
            logs,
            score,
            livesRemaining: lives,
        };

        // Notify user
        // We will try running AI, but we won't block the user from seeing "Finished" if it takes too long.
        // Actually, we can't navigate AND run async easily because unmount kills it.
        // So we will show a "Submitting..." UI and wait for the race.

        const apiKey = localStorage.getItem('gemini_api_key') || '';
        let aiResult = { analysis: "Analysis pending.", cheatingProbability: 0 };

        try {
            const analysisPromise = GeminiService.analyzeExamAttempt(screenshots, logs, apiKey, user?.faceEncoding);
            const timeoutPromise = new Promise<{ analysis: string, cheatingProbability: number }>((resolve) => {
                setTimeout(() => resolve({
                    analysis: "AI Analysis timed out due to slow network. Manual review recommended.",
                    cheatingProbability: 0
                }), 10000); // Reduced to 10s
            });

            aiResult = await Promise.race([analysisPromise, timeoutPromise]);
        } catch (e) {
            console.error("Analysis Error", e);
            aiResult = { analysis: "Analysis failed.", cheatingProbability: 0 };
        }

        const finalAttempt = {
            ...attemptBase,
            aiAnalysis: aiResult.analysis,
            cheatingProbability: aiResult.cheatingProbability,
        };

        try {
            StorageService.saveAttempt(finalAttempt);
        } catch (e) {
            if (StorageService.isQuotaError(e)) {
                setShowStorageModal(true);
                setIsSubmitting(false); // Allow retrying after cleanup
                submittingRef.current = false;
                return;
            }
            throw e;
        }

        navigate('/student/dashboard');
        alert(`Exam Submitted!\nScore: ${score}/${test?.questions.length}\nAI Cheating Prob: ${aiResult.cheatingProbability}%`);
    };

    if (!test) return <div>Test Loading...</div>;

    const currentQ = test.questions[currentQuestion];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6 relative">

            {/* Top Bar */}
            <div className="w-full max-w-5xl bg-white rounded-xl shadow-sm p-4 flex justify-between items-center mb-6">
                <div>
                    <h2 className="font-bold text-lg text-gray-800">{test.title}</h2>
                    <span className="text-sm text-gray-500">Question {currentQuestion + 1} of {test.questions.length}</span>
                </div>

                <div className="flex items-center gap-6">
                    <div className={clsx("flex items-center gap-2 font-mono text-xl font-bold", lives < 2 ? "text-red-600" : "text-gray-700")}>
                        <Eye size={20} />
                        Lives: {lives}
                    </div>
                    <div className={clsx("flex items-center gap-2 font-mono text-xl font-bold", timeLeft < 60 ? "text-red-600" : "text-indigo-600")}>
                        <Clock size={20} />
                        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Question Section */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-8 h-[600px] flex flex-col">
                    <h3 className="text-xl font-medium text-gray-900 mb-8 leading-relaxed">
                        {currentQ.text}
                    </h3>

                    <div className="space-y-4 flex-1">
                        {currentQ.options.map((opt, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleOptionSelect(currentQ.id, idx)}
                                className={`w-full text-left p-4 rounded-xl border-2 transition-all
                            ${answers[currentQ.id] === idx
                                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-medium'
                                        : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}
                            >
                                <span className="inline-block w-8 font-bold text-gray-400">{String.fromCharCode(65 + idx)}.</span>
                                {opt}
                            </button>
                        ))}
                    </div>

                    <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
                        <button
                            disabled={currentQuestion === 0}
                            onClick={() => {
                                setCurrentQuestion(p => p - 1);
                                captureEvidence('navigation');
                            }}
                            className="px-6 py-2 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-50"
                        >
                            Previous
                        </button>

                        {currentQuestion < test.questions.length - 1 ? (
                            <button
                                onClick={() => {
                                    setCurrentQuestion(p => p + 1);
                                    captureEvidence('navigation');
                                }}
                                className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                            >
                                Next Question
                            </button>
                        ) : (
                            <button
                                onClick={finishExam}
                                disabled={isSubmitting}
                                className="px-8 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-lg shadow-green-200"
                            >
                                {isSubmitting ? 'Submitting...' : 'Finish Exam'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Proctoring Sidebar */}
                <div className="space-y-6">
                    {/* Webcam Feed */}
                    <div className="bg-black rounded-xl overflow-hidden shadow-lg aspect-video relative">
                        {isMonitoring ? (
                            <>
                                <Webcam
                                    audio={false}
                                    ref={webcamRef}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-2 right-2 bg-red-600 w-3 h-3 rounded-full animate-pulse"></div>
                                <div className="absolute bottom-2 left-2 text-white text-xs bg-black/50 px-2 py-1 rounded">
                                    Monitoring Active
                                </div>
                            </>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-500 bg-gray-900">
                                <span className="text-sm font-medium">Monitoring Stopped</span>
                            </div>
                        )}
                    </div>

                    {/* Warnings Log */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 h-64 overflow-y-auto">
                        <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                            <AlertCircle size={16} /> Session Logs
                        </h4>
                        <div className="space-y-2">
                            {logs.length === 0 && <p className="text-gray-400 text-sm italic">Session initiated...</p>}
                            {logs.map((log, i) => (
                                <div key={i} className="text-xs p-2 bg-red-50 text-red-700 rounded border border-red-100">
                                    <span className="font-mono opacity-70">[{new Date(log.timestamp).toLocaleTimeString()}]</span> {log.message}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>

            {showWarningModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center gap-3 text-amber-600 mb-4">
                            <AlertTriangle size={32} />
                            <h3 className="text-xl font-bold text-gray-900">Proctoring Alert</h3>
                        </div>

                        <p className="text-gray-700 font-medium mb-2">Suspicious activity detected:</p>
                        <div className="bg-red-50 p-3 rounded-lg border border-red-100 text-red-700 text-sm mb-4">
                            {warningReason}
                        </div>

                        <div className="flex items-center gap-2 mb-6">
                            <span className="text-gray-500">Lives Remaining:</span>
                            <div className="flex gap-1">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className={`w-3 h-3 rounded-full ${i < lives ? 'bg-green-500' : 'bg-gray-200'}`} />
                                ))}
                            </div>
                            <span className="font-bold ml-auto text-xl">{lives}/3</span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={finishExam}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                            >
                                Quit Exam
                            </button>
                            <button
                                onClick={() => {
                                    setShowWarningModal(false);
                                    document.documentElement.requestFullscreen().catch(() => { });
                                }}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showStorageModal && (
                <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-md">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-300 border border-gray-100">
                        <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mb-6 mx-auto">
                            <AlertCircle size={32} />
                        </div>

                        <h3 className="text-2xl font-black text-gray-900 text-center mb-2 tracking-tight">Storage Space Full</h3>
                        <p className="text-gray-600 text-center mb-8 leading-relaxed">
                            Your browser's storage is full due to exam screenshots. To save this exam, we need to clear your previous exam history.
                        </p>

                        <div className="space-y-3">
                            <button
                                onClick={() => {
                                    StorageService.clearAttempts();
                                    setShowStorageModal(false);
                                    finishExam(); // Retry saving
                                }}
                                className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 group"
                            >
                                Clear History & Save Now
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button
                                onClick={() => setShowStorageModal(false)}
                                className="w-full py-3 text-gray-500 font-medium hover:text-gray-700 transition-colors"
                            >
                                Dismiss
                            </button>
                        </div>

                        <p className="mt-6 text-xs text-gray-400 text-center uppercase tracking-widest font-semibold">
                            Action Required to Proceed
                        </p>
                    </div>
                </div>
            )}


        </div>
    );
}
