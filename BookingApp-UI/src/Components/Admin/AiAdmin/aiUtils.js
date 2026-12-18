export const empty = {
    intents: {
        code: '',
        name: '',
        description: '',
        enabled: true,
    },

    examples: {
        intentId: '',
        exampleText: '',
        verified: true,
    },

    knowledge: {
        intentId: '',
        title: '',
        content: '',
        systemPrompt: '',
        enabled: true,
    },
};

// LẤY ID NGƯỜI DÙNG ĐANG ĐĂNG NHẬP
export const getCurrentUserId = () => {
    try {
        const user = JSON.parse(localStorage.getItem('user') || 'null');

        return String(user?.id_user || user?.idUser || '').trim();
    } catch {
        return '';
    }
};
