import React from 'react';
import ReactMarkdown from 'react-markdown';
import { User, Bot } from 'lucide-react';
import { motion } from 'motion/react';

interface ChatMessageProps {
  role: 'user' | 'model';
  text: string;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ role, text }) => {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex max-w-[85%] sm:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${isUser ? 'bg-emerald-500 ml-3' : 'bg-zinc-700 mr-3'}`}>
          {isUser ? <User size={18} className="text-white" /> : <Bot size={18} className="text-emerald-400" />}
        </div>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
          isUser 
            ? 'bg-emerald-600 text-white rounded-tr-none' 
            : 'bg-zinc-800 text-zinc-100 border border-zinc-700 rounded-tl-none'
        }`}>
          <div className="markdown-body prose prose-invert prose-sm max-w-none">
            <ReactMarkdown>{text}</ReactMarkdown>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
