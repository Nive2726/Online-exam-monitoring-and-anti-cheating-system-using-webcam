import { Link } from 'react-router-dom';
import { ShieldCheck, Brain, Lock, Users, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Landing() {
    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
                            <ShieldCheck size={24} />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-indigo-400">
                            ExamGuard AI
                        </span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
                        <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
                        <a href="#about" className="hover:text-indigo-600 transition-colors">About</a>
                        <Link
                            to="/login"
                            className="bg-indigo-600 text-white px-5 py-2 rounded-full hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-4">
                <div className="max-w-7xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium mb-6 animate-fade-in">
                        <Brain size={16} />
                        <span>Powered by Advanced AI</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight mb-6">
                        The Future of <br />
                        <span className="text-indigo-600">Secure Examinations</span>
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
                        ExamGuard AI provides a robust, AI-driven proctoring solution that ensures integrity and fairness in every online assessment.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <Link
                            to="/login"
                            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-2"
                        >
                            Get Started Now
                            <ArrowRight size={20} />
                        </Link>
                        <a
                            href="#features"
                            className="w-full sm:w-auto px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-xl font-bold text-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                        >
                            Learn More
                        </a>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Unmatched Security Features</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">Built with cutting-edge technology to maintain the highest standards of academic integrity.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Brain className="text-indigo-600" />,
                                title: "AI Proctoring",
                                desc: "Real-time behavioral analysis and identity verification using advanced vision models."
                            },
                            {
                                icon: <Lock className="text-indigo-600" />,
                                title: "Secure Browse",
                                desc: "Prevent unauthorized access to external resources or applications during the exam session."
                            },
                            {
                                icon: <CheckCircle2 className="text-indigo-600" />,
                                title: "Instant Reports",
                                desc: "Detailed integrity reports generated immediately after each exam for faculty review."
                            }
                        ].map((feature, i) => (
                            <div key={i} className="p-8 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-6">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Faculty & Students Section */}
            <section id="about" className="py-24 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-4xl font-bold text-gray-900 mb-6">Designed for Seamless Integration</h2>
                            <ul className="space-y-4">
                                {[
                                    "Easy setup for educational institutions",
                                    "Intuitive dashboard for faculty management",
                                    "User-friendly interface for students",
                                    "Real-time monitoring and support"
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-gray-700">
                                        <div className="h-5 w-5 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                                            <CheckCircle2 size={14} />
                                        </div>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="relative">
                            <div className="absolute -inset-4 bg-indigo-100 rounded-3xl -rotate-2 opacity-50"></div>
                            <div className="relative bg-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                                        <Users size={24} />
                                    </div>
                                    <h4 className="text-xl font-bold">Comprehensive Solution</h4>
                                </div>
                                <p className="text-indigo-100 mb-6">
                                    "ExamGuard AI transformed how we conduct online assessments. The AI proctoring is incredibly accurate and easy to use."
                                </p>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-indigo-400"></div>
                                    <div>
                                        <p className="font-bold">Dr. Sarah Jenkins</p>
                                        <p className="text-sm text-indigo-200">Head of Department</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-2">
                        <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
                            <ShieldCheck size={20} />
                        </div>
                        <span className="text-lg font-bold text-gray-900">
                            ExamGuard AI
                        </span>
                    </div>
                    <p className="text-gray-500 text-sm">
                        © 2026 ExamGuard AI. All rights reserved.
                    </p>
                    <div className="flex gap-6">
                        <Link to="/login" className="text-gray-500 hover:text-indigo-600 transition-colors text-sm">Privacy</Link>
                        <Link to="/login" className="text-gray-500 hover:text-indigo-600 transition-colors text-sm">Terms</Link>
                        <Link to="/login" className="text-gray-500 hover:text-indigo-600 transition-colors text-sm">Contact</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
