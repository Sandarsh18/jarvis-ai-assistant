'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/chat');
    }
  }, [router]);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-blue-950 dark:to-purple-950">
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-4xl text-center space-y-8">
          <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Jarvis AI Assistant
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Your enterprise-grade AI assistant powered by Gemini 2.5 Flash with RAG capabilities
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12">
            <Link
              href="/register"
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-2xl transition-all transform hover:scale-105"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-semibold rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:shadow-lg transition-all"
            >
              Sign In
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="text-4xl mb-4">🤖</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Advanced AI
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Powered by Google's Gemini 2.5 Flash model
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Secure & Private
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                JWT authentication with encrypted storage
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                Real-time Responses
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Streaming AI responses for instant feedback
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-gray-600 dark:text-gray-400">
        <p>Built with Next.js, NestJS, and Gemini AI</p>
      </footer>
    </div>
  );
}

  const handleSend = async () => {
    if (!message.trim()) return;
    
    setLoading(true);
    setResponse('');
    
    try {
      const eventSource = apiClient.createStreamingChat(message, userId, false);
      
      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.done) {
          eventSource.close();
          setLoading(false);
        } else if (data.text) {
          setResponse((prev) => prev + data.text);
        }
      };
      
      eventSource.onerror = () => {
        eventSource.close();
        setLoading(false);
        setResponse('Error: Failed to connect to API');
      };
    } catch (error) {
      setLoading(false);
      setResponse('Error: ' + (error as Error).message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black p-8">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Jarvis AI
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Enterprise AI Assistant powered by Gemini 2.5 Flash
          </p>
        </div>

        <div className="space-y-4 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Your Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full h-32 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Ask me anything..."
              disabled={loading}
            />
          </div>

          <button
            onClick={handleSend}
            disabled={loading || !message.trim()}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Generating...' : 'Send Message'}
          </button>

          {response && (
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Response:
              </h3>
              <div className="text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
                {response}
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-xs text-gray-500 dark:text-gray-600">
          Monorepo: Next.js 16 + NestJS 11 | AI: Gemini | RAG: Pinecone | DB: PostgreSQL + Redis
        </div>
      </div>
    </div>
  );
}
