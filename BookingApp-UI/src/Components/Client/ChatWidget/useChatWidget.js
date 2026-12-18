import { useEffect, useState, useRef } from 'react';
import apiClient from '../../../utils/apiClient';

export default function useChatWidget() {
    const [open, setOpen] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);

    const messagesEndRef = useRef(null);

    const getUserId = () => {
        const user = localStorage.getItem('user');

        if (!user) return null;

        try {
            return JSON.parse(user)?.id_user || null;
        } catch {
            return null;
        }
    };

    useEffect(() => {
        fetchChatHistory();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
        });
    };

    const fetchChatHistory = async () => {
        try {
            const userId = getUserId();

            if (!userId) return;

            const res = await apiClient.get(`/customer/chat/history/idUser=${userId}`);

            const list = (res.data.data || []).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

            setConversations(list);

            // load cuộc trò chuyện mới nhất
            if (list.length > 0) {
                selectConversation(list[0]);
            }
        } catch (err) {
            console.error('Lỗi lấy lịch sử chat', err);
        }
    };

    const selectConversation = (conversation) => {
        if (sending) return;
        setSelectedConversation(conversation);

        const msgs = (conversation.messageDTOS || []).map((item) => ({
            sender: item.sender === 'AI' ? 'ai' : 'user',
            content: item.content,
            time: item.createdAt?.substring(11, 16),
        }));

        setMessages(msgs);
    };

    const createNewConversation = () => {
        if (sending) return;
        const newConversation = {
            idConversation: null,
            title: 'Cuộc trò chuyện mới',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messageDTOS: [
                {
                    idMessage: null,
                    sender: 'AI',
                    content:
                        'Xin chào! Tôi là trợ lý AI của KingTech.\n\nTôi có thể hỗ trợ bạn:\n\n• Kiểm tra đơn sửa chữa\n• Đặt lịch sửa chữa\n• Tư vấn lỗi thiết bị\n• Báo giá dịch vụ\n• Hướng dẫn xử lý lỗi đơn giản\n\nBạn cần hỗ trợ vấn đề gì?',
                    createdAt: new Date().toISOString(),
                },
            ],
        };

        setSelectedConversation(newConversation);

        setMessages([
            {
                sender: 'ai',
                content:
                    'Xin chào! Tôi là trợ lý AI của KingTech.\n\nTôi có thể hỗ trợ bạn:\n\n• Kiểm tra đơn sửa chữa\n• Đặt lịch sửa chữa\n• Tư vấn lỗi thiết bị\n• Báo giá dịch vụ\n• Hướng dẫn xử lý lỗi đơn giản\n\nBạn cần hỗ trợ vấn đề gì?',
                time: new Date().toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                }),
            },
        ]);
    };

    const sendMessage = async () => {
        if (!input.trim() || sending) return;

        const question = input.trim();

        setInput('');

        const currentTime = new Date().toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
        });

        // thêm tin nhắn user + loading AI
        setMessages((prev) => [
            ...prev,
            {
                sender: 'user',
                content: question,
                time: currentTime,
            },
            {
                sender: 'ai',
                content: '',
                loading: true,
                time: '',
            },
        ]);

        setSending(true);

        try {
            const payload = {
                idConversation: selectedConversation?.idConversation || null,
                message: question,
            };

            const res = await apiClient.post(`/chat`, payload);

            const data = res.data;

            const id = data.idConversation || selectedConversation?.idConversation;
            if (id) {
                const now = new Date().toISOString();
                const updated = {
                    ...selectedConversation,
                    idConversation: id,
                    title: selectedConversation?.idConversation ? selectedConversation.title : question,
                    createdAt: selectedConversation?.createdAt || now,
                    updatedAt: now,
                    messageDTOS: [
                        ...(selectedConversation?.messageDTOS || []),
                        { sender: 'USER', content: question, createdAt: now },
                        { sender: 'AI', content: data.message, createdAt: now },
                    ],
                };
                setSelectedConversation(updated);
                setConversations((prev) => [updated, ...prev.filter((item) => item.idConversation !== id)]);
            }

            // xóa loading + thêm câu trả lời AI
            setMessages((prev) => [
                ...prev.filter((item) => !item.loading),
                {
                    sender: 'ai',
                    content: data.message,
                    time: new Date().toLocaleTimeString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                    }),
                },
            ]);
        } catch (error) {
            console.error('Chat lỗi:', error.response?.data || error);

            // xóa loading + báo lỗi
            setMessages((prev) => [
                ...prev.filter((item) => !item.loading),
                {
                    sender: 'ai',
                    content: 'Xin lỗi, hiện tại tôi không thể trả lời.',
                    time: new Date().toLocaleTimeString('vi-VN', {
                        hour: '2-digit',
                        minute: '2-digit',
                    }),
                },
            ]);
        } finally {
            setSending(false);
        }
    };

    const deleteConversation = async (id) => {
        if (sending) return;
        try {
            await apiClient.delete(`/customer/chat/idChat=${id}`);

            // Xóa khỏi sidebar
            const newConversations = conversations.filter((item) => item.idConversation !== id);

            setConversations(newConversations);

            // Nếu đang mở đúng cuộc chat vừa xóa
            if (selectedConversation?.idConversation === id) {
                if (newConversations.length > 0) {
                    selectConversation(newConversations[0]);
                } else {
                    createNewConversation();
                }
            }
        } catch (error) {
            console.error('Xóa cuộc trò chuyện thất bại:', error.response?.data || error);
        }
    };
    return {
        open,
        setOpen,
        showHistory,
        setShowHistory,
        conversations,
        messages,
        selectedConversation,
        input,
        setInput,
        sending,
        messagesEndRef,
        createNewConversation,
        selectConversation,
        sendMessage,
        deleteConversation,
    };
}
