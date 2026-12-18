import React from 'react';
import { X, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import logo from '../../../assets/logo.png';
export default function ChatHeader({ showHistory, setShowHistory, setOpen }) {
    return (
        <header className="flex items-center justify-between border-b px-4 py-3 sm:px-5 sm:py-4">
            <div className="flex items-center gap-3">
                <button onClick={() => setShowHistory(!showHistory)} className="rounded-lg p-2 hover:bg-gray-100">
                    {showHistory ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
                </button>

                <img src={logo} className="h-10 w-10 rounded-full object-cover" />

                <div>
                    <h3 className="font-semibold">KingTech AI</h3>

                    <p className="text-xs text-gray-500">Trợ lý hỗ trợ khách hàng</p>
                </div>
            </div>

            <button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-gray-100">
                <X size={20} />
            </button>
        </header>
    );
}
