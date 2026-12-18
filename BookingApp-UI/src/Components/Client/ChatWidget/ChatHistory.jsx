import React from 'react';
import { X, MessageSquarePlus, Trash2 } from 'lucide-react';
export default function ChatHistory({
    showHistory,
    setShowHistory,
    createNewConversation,
    conversations,
    selectedConversation,
    selectConversation,
    deleteConversation,
    sending,
}) {
    return (
        <aside
            className={`absolute inset-y-0 left-0 z-20 w-72 border-r bg-gray-50 transition-transform duration-300 sm:static sm:block ${showHistory ? 'translate-x-0' : '-translate-x-full sm:hidden'} `}
        >
            <div className="flex items-center justify-between border-b p-4">
                <span className="font-semibold">Lịch sử chat</span>

                <button onClick={() => setShowHistory(false)} className="rounded-lg p-2 hover:bg-gray-200 sm:hidden">
                    <X size={18} />
                </button>
            </div>

            <div className="border-b p-4">
                <button
                    disabled={sending}
                    onClick={createNewConversation}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-medium text-white hover:bg-orange-600"
                >
                    <MessageSquarePlus size={18} />
                    Cuộc trò chuyện mới
                </button>
            </div>

            <div className="h-[calc(100%-130px)] overflow-y-auto">
                {conversations.map((item) => {
                    const isSelected = selectedConversation?.idConversation === item.idConversation;

                    return (
                        <div
                            key={item.idConversation}
                            className={`group flex cursor-pointer items-center justify-between border-b px-4 py-3 transition ${isSelected ? 'border-l-4 border-l-orange-500 bg-orange-100' : 'hover:bg-white'} `}
                        >
                            <button
                                disabled={sending}
                                onClick={() => selectConversation(item)}
                                className="min-w-0 flex-1 text-left"
                            >
                                <p
                                    className={`truncate font-medium ${isSelected ? 'text-orange-600' : 'text-gray-800'} `}
                                >
                                    {item.title}
                                </p>

                                <p className={`mt-1 text-xs ${isSelected ? 'text-orange-500' : 'text-gray-500'} `}>
                                    {item.createdAt}
                                </p>
                            </button>

                            <button
                                disabled={sending}
                                onClick={() => deleteConversation(item.idConversation)}
                                className={`ml-2 rounded-lg p-2 text-gray-400 hover:bg-red-100 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100`}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </aside>
    );
}
