import { Send, Menu, Bot, User as UserIcon } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";

interface Message {
  role: "USER" | "ASSISTANT";
  content: string;
}

interface ChatAreaProps {
  messages: Message[];
  onSendMessage: (query: string) => void;
  isLoading: boolean;
  onToggleSidebar: () => void;
}

export default function ChatArea({ messages, onSendMessage, isLoading, onToggleSidebar }: ChatAreaProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#212121] h-screen relative">
      {/* Mobile header */}
      <div className="md:hidden sticky top-0 z-10 flex items-center p-3 border-b border-white/10 bg-[#212121]">
        <button 
          onClick={onToggleSidebar}
          className="p-2 -ml-2 text-[#b4b4b4] hover:text-white transition-colors rounded-md"
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <Menu size={24} />
        </button>
        <span className="font-medium text-[#ececec] ml-2">ChatGPT</span>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto w-full">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6">
              <Bot size={32} className="text-[#212121]" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">How can I help you today?</h1>
          </div>
        ) : (
          <div className="w-full">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`w-full py-6 px-4 ${msg.role === "USER" ? "" : "bg-[#2f2f2f]"}`}
              >
                <div className="max-w-3xl mx-auto flex gap-4 md:gap-6">
                  <div className="shrink-0 mt-1">
                    {msg.role === "USER" ? (
                      <div className="w-8 h-8 rounded-sm bg-blue-500 flex items-center justify-center text-white">
                        <UserIcon size={18} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-sm bg-[#10a37f] flex items-center justify-center text-white">
                        <Bot size={18} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 prose prose-invert max-w-none text-[#ececec]">
                    {/* Basic text rendering for now, could use react-markdown later */}
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="w-full py-6 px-4 bg-[#2f2f2f]">
                <div className="max-w-3xl mx-auto flex gap-4 md:gap-6">
                  <div className="shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-sm bg-[#10a37f] flex items-center justify-center text-white">
                      <Bot size={18} />
                    </div>
                  </div>
                  <div className="flex-1 flex items-center gap-1 mt-3">
                    <div className="w-2 h-2 bg-[#ececec] rounded-full animate-bounce [animation-delay:0ms]" />
                    <div className="w-2 h-2 bg-[#ececec] rounded-full animate-bounce [animation-delay:150ms]" />
                    <div className="w-2 h-2 bg-[#ececec] rounded-full animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-24" /> {/* Bottom padding so input doesn't overlap */}
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#212121] via-[#212121] to-transparent pt-6 pb-6 px-4 md:px-0">
        <div className="max-w-3xl mx-auto relative">
          <form onSubmit={handleSubmit} className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message ChatGPT..."
              className="w-full bg-[#2f2f2f] text-white rounded-xl pl-4 pr-12 py-3.5 focus:outline-none focus:ring-1 focus:ring-white/20 resize-none overflow-hidden min-h-[52px] max-h-[200px] h-auto"
              rows={1}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = target.scrollHeight + 'px';
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              title="Send message"
              className={`absolute right-2 bottom-2 p-1.5 rounded-lg transition-colors flex items-center justify-center ${
                input.trim() && !isLoading 
                  ? 'bg-white text-black hover:bg-gray-200' 
                  : 'bg-[#212121] text-[#b4b4b4]'
              }`}
            >
              <Send size={18} />
            </button>
          </form>
          <div className="text-center text-xs text-[#b4b4b4] mt-2">
            ChatGPT can make mistakes. Consider verifying important information.
          </div>
        </div>
      </div>
    </div>
  );
}
