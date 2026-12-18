import React from 'react';
import logo from '../../../assets/logo.png';
export default function ChatLauncher({ setOpen }) {
    return (
        <button onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-50 transition hover:scale-105">
            <img src={logo} className="h-14 w-14 rounded-full shadow-xl sm:h-16 sm:w-16" />
        </button>
    );
}
