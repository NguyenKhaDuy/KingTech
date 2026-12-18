import React from 'react';
const MessageContent = ({ content, sender }) => {
    if (sender !== 'ai') {
        return <span>{content}</span>;
    }

    const formatText = (text) => {
        return (
            text
                // Bỏ markdown bold **text**
                .replace(/\*\*(.*?)\*\*/g, '$1')

                // Bỏ markdown heading ###, ##, #
                .replace(/^#+\s*/gm, '')

                // Bỏ "Lưu ý:"
                .replace(/Lưu ý:/g, '')

                // Chuẩn hóa bullet
                .replace(/•\s*/g, '• ')

                .trim()
        );
    };

    const lines = formatText(content).split('\n');

    return (
        <div className="space-y-2 text-sm leading-relaxed">
            {lines.map((line, index) => {
                const text = line.trim();

                if (!text) {
                    return <div key={index} className="h-2" />;
                }

                // Đường phân cách
                if (text.includes('---')) {
                    return <div key={index} className="my-3 border-t border-gray-200" />;
                }

                // Tiêu đề
                if (
                    text.startsWith('Thiết bị') ||
                    text.startsWith('Nguyên nhân') ||
                    text.startsWith('Chi phí') ||
                    text.startsWith('Cách kiểm tra') ||
                    text.startsWith('Khi nào nên gọi') ||
                    text.startsWith('Có nên gọi thợ') ||
                    text.startsWith('Vì sao') ||
                    text.startsWith('Trước khi gọi thợ') ||
                    text.startsWith('Khi nào cần gọi thợ')
                ) {
                    return (
                        <p key={index} className="mt-3 font-bold text-orange-600">
                            {text}
                        </p>
                    );
                }

                // List dạng •
                if (text.startsWith('•')) {
                    return (
                        <div key={index} className="flex gap-2 text-gray-700">
                            <span className="text-orange-500">•</span>

                            <span>{text.replace(/^•\s*/, '')}</span>
                        </div>
                    );
                }

                // List dạng -
                if (text.startsWith('-')) {
                    return (
                        <div key={index} className="flex gap-2 text-gray-700">
                            <span className="text-orange-500">•</span>

                            <span>{text.replace(/^-\s*/, '')}</span>
                        </div>
                    );
                }

                // Số thứ tự: 1. 2. 3.
                if (/^\d+\./.test(text)) {
                    const number = text.match(/^\d+\./)[0];

                    return (
                        <div key={index} className="flex gap-2 text-gray-700">
                            <span className="font-medium text-orange-500">{number}</span>

                            <span>{text.replace(/^\d+\.\s*/, '')}</span>
                        </div>
                    );
                }

                // Dòng key:value
                if (text.includes(':')) {
                    const [key, ...rest] = text.split(':');

                    return (
                        <p key={index}>
                            <span className="font-semibold text-gray-700">{key}:</span>

                            <span className="ml-1 text-gray-600">{rest.join(':')}</span>
                        </p>
                    );
                }

                return (
                    <p key={index} className="text-gray-700">
                        {text}
                    </p>
                );
            })}
        </div>
    );
};
export default MessageContent;
