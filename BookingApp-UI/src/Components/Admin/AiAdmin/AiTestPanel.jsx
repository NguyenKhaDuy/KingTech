import React from 'react';
import { FlaskConical, Search, Loader2, Code2 } from 'lucide-react';
import { ui } from './aiStyles.js';
export default function AiTestPanel({ testText, setTestText, busy, runTest, testResult }) {
    return (
        <div className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="mb-4 flex items-center gap-2 text-slate-800">
                    <FlaskConical className="text-orange-500" />
                    <h2 className="font-bold">Kiểm thử phân loại Intent</h2>
                </div>
                <p className="mb-4 text-sm text-slate-500">Nhập câu hỏi để kiểm tra kết quả phân loại của chatbot.</p>
                <textarea
                    className={ui.input}
                    rows={6}
                    value={testText}
                    onChange={(e) => setTestText(e.target.value)}
                    placeholder="Ví dụ: Máy lạnh báo lỗi E1"
                />
                <button className={`${ui.primary} mt-4`} disabled={busy || !testText.trim()} onClick={runTest}>
                    {busy ? <Loader2 size={17} className="animate-spin" /> : <Search size={17} />} Phân loại
                </button>
            </section>
            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
                    <Code2 className="text-orange-500" /> Kết quả phân loại
                </h2>
                {testResult != null ? (
                    <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
                        {JSON.stringify(testResult, null, 2)}
                    </pre>
                ) : (
                    <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-400">
                        Kết quả sẽ hiển thị tại đây.
                    </p>
                )}
            </section>
        </div>
    );
}
