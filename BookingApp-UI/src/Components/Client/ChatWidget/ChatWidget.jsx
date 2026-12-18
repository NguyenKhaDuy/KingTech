import React from 'react';
import useChatWidget from './useChatWidget';
import ChatHistory from './ChatHistory';
import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';
import ChatLauncher from './ChatLauncher';

export default function ChatWidget() {
    const state = useChatWidget();
    const { open, showHistory, setShowHistory } = state;
    return open ? (
        <div className="fixed inset-0 z-50 flex overflow-hidden bg-white shadow-2xl sm:bottom-6 sm:left-auto sm:right-6 sm:top-auto sm:h-[600px] sm:w-[700px] sm:max-w-[90vw] sm:rounded-3xl sm:border">
            <ChatHistory {...state} />
            {showHistory && (
                <div onClick={() => setShowHistory(false)} className="absolute inset-0 z-10 bg-black/30 sm:hidden" />
            )}
            <section className="flex min-w-0 flex-1 flex-col">
                <ChatHeader {...state} />
                <ChatMessages {...state} />
                <ChatInput {...state} />
            </section>
        </div>
    ) : (
        <ChatLauncher {...state} />
    );
}
