import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trash2, Github, MessageSquare } from 'lucide-react';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { sendMessageStream, Message } from './services/gemini';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string) => {
    const userMessage: Message = {
      role: 'user',
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const modelMessage: Message = {
        role: 'model',
        text: '',
        timestamp: Date.now(),
      };
      
      setMessages((prev) => [...prev, modelMessage]);

      let fullResponse = '';
      const stream = sendMessageStream(text);
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = fullResponse;
          return newMessages;
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: 'Sorry, I encountered an error. Please check your API key and try again.',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-10 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-600 p-1.5 rounded-lg">
              <Sparkles size={20} className="text-white" />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">Chat_With_NooriAI</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={clearChat}
              className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
              title="Clear Chat"
            >
              <Trash2 size={20} />
            </button>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-colors"
            >
              <Github size={20} />
            </a>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-32 min-h-screen flex flex-col">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 opacity-60">
            <div className="p-4 bg-zinc-900 rounded-full border border-zinc-800">
              <MessageSquare size={48} className="text-emerald-500" />
            </div>
            <div>
              <h2 className="text-2xl font-medium text-zinc-200">How can I help you today?</h2>
              <p className="text-zinc-500 mt-2 max-w-sm mx-auto">
                Start a conversation with Gemini. Ask questions, get help with code, or just chat.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md pt-4">
              {['Explain quantum physics', 'Write a React hook', 'Plan a 3-day trip', 'Help me with math'].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSend(suggestion)}
                  className="px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm hover:border-emerald-500/50 hover:bg-zinc-800 transition-all text-left"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1">
            <AnimatePresence initial={false}>
              {messages.map((msg, idx) => (
                <ChatMessage key={idx} role={msg.role} text={msg.text} />
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Input Area */}
      <footer className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent pt-10 pb-6">
        <div className="max-w-4xl mx-auto px-4">
          <ChatInput onSend={handleSend} disabled={isLoading} />
          <p className="text-[10px] text-center text-zinc-600 mt-3 uppercase tracking-widest font-medium">
            Powered by Gemini 3 Flash · AI can make mistakes
          </p>
        </div>
      </footer>
    </div>
  );
}
