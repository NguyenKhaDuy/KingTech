import React from 'react';
import { Send } from 'lucide-react';
export default function ChatInput({ input, setInput, sendMessage, sending }) {
    return (
        <footer className="border-t bg-white p-3 sm:p-4">
            <div className="flex items-center gap-3 rounded-2xl border bg-gray-50 px-3 py-2">
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            sendMessage();
                        }
                    }}
                    placeholder="Nhập câu hỏi..."
                    className="h-10 flex-1 bg-transparent outline-none"
                />

                <button
                    onClick={sendMessage}
                    disabled={sending}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-white transition ${sending ? 'cursor-not-allowed bg-gray-400' : 'bg-orange-500 hover:bg-orange-600'} `}
                >
                    {sending ? <div className="h-4 w-4 animate-pulse rounded-sm bg-white" /> : <Send size={18} />}
                </button>
            </div>
        </footer>
    );
}
