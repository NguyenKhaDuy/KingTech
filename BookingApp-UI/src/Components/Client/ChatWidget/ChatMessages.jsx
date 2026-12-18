import React from 'react';
import { Bot } from 'lucide-react';
import MessageContent from './MessageContent';
import TypingMessage from './TypingMessage';
export default function ChatMessages({ messages, messagesEndRef }) {
    return (
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 sm:p-5">
            <div className="space-y-5">
                {messages.map((item, index) => (
                    <div key={index} className={item.sender === 'ai' ? 'flex gap-3' : 'flex justify-end'}>
                        {item.sender === 'ai' && (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
                                <Bot size={18} />
                            </div>
                        )}

                        <div className="max-w-[90%] sm:max-w-[75%]">
                            <div
                                className={`rounded-2xl px-4 py-3 shadow ${
                                    item.sender === 'ai'
                                        ? 'rounded-tl-sm bg-white'
                                        : 'rounded-tr-sm bg-orange-500 text-white'
                                } `}
                            >
                                {item.loading ? (
                                    <TypingMessage />
                                ) : (
                                    <MessageContent content={item.content} sender={item.sender} />
                                )}
                            </div>
                            <p className="mt-1 text-xs text-gray-400">{item.time}</p>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
        </main>
    );
}
