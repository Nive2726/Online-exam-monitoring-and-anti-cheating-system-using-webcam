import { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/storage';
import { Camera, RefreshCw, Save, CheckCircle, AlertCircle, Settings } from 'lucide-react';
import clsx from 'clsx';

export default function StudentSettings() {
    const { user, updateUser } = useAuth();
    const webcamRef = useRef<Webcam>(null);
    const [imgSrc, setImgSrc] = useState<string | null>(user?.faceEncoding || null);
    const [isCameraOn, setIsCameraOn] = useState(false);
    const [geminiKey, setGeminiKey] = useState(localStorage.getItem('gemini_api_key') || '');
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const capture = useCallback(() => {
        if (webcamRef.current) {
            const imageSrc = webcamRef.current.getScreenshot();
            setImgSrc(imageSrc);
            setIsCameraOn(false);
        }
    }, [webcamRef]);

    const handleSave = () => {
        if (imgSrc && user) {
            updateUser({ faceEncoding: imgSrc });
            StorageService.saveUser({ ...user, faceEncoding: imgSrc });

            // Save API Key
            if (geminiKey) {
                localStorage.setItem('gemini_api_key', geminiKey);
            }

            setMessage({ type: 'success', text: 'Settings saved successfully!' });
            setTimeout(() => setMessage(null), 3000);
        } else {
            setMessage({ type: 'error', text: 'Please capture a face image first.' });
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-500">Manage your profile and examination configuration.</p>
            </div>

            {message && (
                <div className={clsx(
                    "p-4 rounded-lg flex items-center gap-2",
                    message.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                )}>
                    {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    {message.text}
                </div>
            )}

            {/* Face Registration Section */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Camera className="text-indigo-600" />
                    Face Registration (Required)
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                    This image will be used to verify your identity during exams. Please ensure good lighting and face the camera directly.
                </p>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Camera/Preview Area */}
                    <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden relative flex items-center justify-center border-2 border-dashed border-gray-300">
                        {isCameraOn ? (
                            <>
                                <Webcam
                                    audio={false}
                                    ref={webcamRef}
                                    screenshotFormat="image/jpeg"
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    onClick={capture}
                                    className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white text-indigo-600 px-6 py-2 rounded-full font-medium shadow-lg hover:bg-indigo-50 transition-colors"
                                >
                                    Capture Photo
                                </button>
                            </>
                        ) : imgSrc ? (
                            <img src={imgSrc} alt="Face Ref" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-center text-gray-400">
                                <Camera size={48} className="mx-auto mb-2 opacity-50" />
                                <p>No image registered</p>
                            </div>
                        )}
                    </div>

                    {/* Controls */}
                    <div className="flex flex-col justify-center space-y-4">
                        <button
                            onClick={() => setIsCameraOn(true)}
                            className="flex items-center justify-center gap-2 w-full py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            <RefreshCw size={18} />
                            {imgSrc ? 'Retake Photo' : 'Open Camera'}
                        </button>

                        <div className="bg-yellow-50 p-4 rounded-lg text-xs text-yellow-800 border border-yellow-100">
                            <strong>Note:</strong> Your image is stored locally in your browser. Clearing cache will remove it.
                        </div>
                    </div>
                </div>
            </div>

            {/* API Key Configuration */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Settings className="text-indigo-600" />
                    System Configuration
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Google Gemini API Key (Optional but recommended for AI analysis)
                        </label>
                        <input
                            type="password"
                            value={geminiKey}
                            onChange={(e) => setGeminiKey(e.target.value)}
                            placeholder="Enter your API Key here"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                        <p className="text-xs text-gray-500 mt-1">Needed for the 'AI Proctor' analysis at the end of the exam. If empty, analysis will be mocked.</p>
                    </div>
                </div>
            </div>

            {/* Save Action */}
            <div className="flex justify-end">
                <button
                    onClick={handleSave}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center gap-2"
                >
                    <Save size={20} />
                    Save Settings
                </button>
            </div>
        </div>
    );
}
