import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { RobotIcon } from './icons/RobotIcon';
import { UserIcon } from './icons/UserIcon';
import { PaperPlaneIcon } from './icons/PaperPlaneIcon';
import { ScanIcon } from './icons/ScanIcon';
import { CheckIcon } from './icons/CheckIcon';
import { XIcon } from './icons/XIcon';
import { BrainCircuitIcon } from './icons/BrainCircuitIcon';
import MarkdownRenderer from './MarkdownRenderer';


interface ChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onFunctionCallResponse: (approved: boolean, functionCall: any) => void;
}

const FunctionCallApproval: React.FC<{ functionCall: any; onResponse: (approved: boolean) => void; }> = ({ functionCall, onResponse }) => {
    const [isHandled, setIsHandled] = useState(false);

    const handleApproval = (approved: boolean) => {
        setIsHandled(true);
        onResponse(approved);
    };

    let title = 'AI Request';
    let description = 'The AI wants to perform an action.';
    
    if (functionCall.name === 'scanPages') {
        const urls = functionCall.args.urls || [];
        title = 'Scan Request';
        description = `The AI wants to scan ${urls.length} page(s) to gather more information. Proceed?`;
    } else if (functionCall.name === 'analyzeImageFromUrl') {
        title = 'Image Analysis Request';
        description = `The AI wants to analyze an image to answer your question. Proceed?`;
    } else if (functionCall.name === 'scanAllPendingPages') {
         title = 'Full Scan Request';
        description = `The AI wants to perform a full scan of all remaining pages. This may take some time. Proceed?`;
    } else if (functionCall.name === 'performSeoAnalysis') {
        title = 'SEO Analysis Request';
        description = `The AI wants to perform a detailed SEO analysis on ${functionCall.args.url}. Proceed?`;
    }


    return (
        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 max-w-xl">
            <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-sky-100 dark:bg-sky-900/50 rounded-full">
                    <ScanIcon className="h-5 w-5 text-sky-500" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">{title}</h4>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{description}</p>
            {!isHandled && (
                <div className="flex items-center gap-3">
                    <button onClick={() => handleApproval(true)} className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                        <CheckIcon className="h-4 w-4" />
                        Approve
                    </button>
                    <button onClick={() => handleApproval(false)} className="flex-1 flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                        <XIcon className="h-4 w-4" />
                        Decline
                    </button>
                </div>
            )}
        </div>
    );
};


const Chat: React.FC<ChatProps> = ({ messages, onSendMessage, onFunctionCallResponse }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    setIsLoading(lastMessage?.sender === 'user');
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-lg shadow-lg max-w-4xl mx-auto w-full">
       <div className="flex items-center gap-3 p-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
           <div className="p-2 bg-cyan-100 dark:bg-cyan-900/50 rounded-full">
            <BrainCircuitIcon className="h-6 w-6 text-cyan-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">AI Analysis Chat</h2>
      </div>
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="space-y-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
              {msg.sender === 'bot' && (
                <div className="w-9 h-9 rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 flex items-center justify-center shrink-0 shadow">
                  <RobotIcon />
                </div>
              )}
              <div className="max-w-xl">
                 {msg.type === 'text' ? (
                     <div className={`p-3 px-4 rounded-xl shadow-sm ${msg.sender === 'user' ? 'bg-sky-500 text-white rounded-br-none' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none'}`}>
                        {msg.sender === 'user' ? (
                          <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</p>
                        ) : (
                          <div className="text-sm leading-relaxed">
                             <MarkdownRenderer content={msg.text} />
                          </div>
                        )}
                    </div>
                 ) : ( // function_call
                     <FunctionCallApproval functionCall={msg.functionCall} onResponse={(approved) => onFunctionCallResponse(approved, msg.functionCall)} />
                 )}
              </div>
               {msg.sender === 'user' && (
                <div className="w-9 h-9 rounded-full bg-slate-600 dark:bg-slate-700 flex items-center justify-center shrink-0 shadow">
                  <UserIcon />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-r from-sky-500 to-cyan-500 flex items-center justify-center shrink-0 shadow">
                <RobotIcon />
              </div>
              <div className="max-w-md p-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 rounded-bl-none shadow-sm">
                 <div className="flex items-center justify-center space-x-1.5 py-1">
                    <div className="w-1.isloading h-1.5 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 rounded-b-lg flex-shrink-0">
        <form onSubmit={handleSendMessage} className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about the website or tell the AI what to scan next..."
            className="w-full p-3 bg-slate-200 dark:bg-slate-800 rounded-lg text-slate-900 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-shadow"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 focus:outline-none focus:ring-4 focus:ring-sky-500/50 disabled:bg-slate-400 disabled:cursor-not-allowed transform transition-transform hover:scale-105"
          >
            <PaperPlaneIcon />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;