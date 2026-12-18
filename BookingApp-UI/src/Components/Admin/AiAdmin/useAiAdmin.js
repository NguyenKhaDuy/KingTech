import { useCallback, useEffect, useState } from 'react';
import { empty, getCurrentUserId } from './aiUtils.js';
import apiClient from '../../../utils/apiClient';

const AI_PATH = '/admin/ai';

export default function useAiAdmin() {
    const [tab, setTab] = useState('intents');
    const [intents, setIntents] = useState([]);
    const [examples, setExamples] = useState([]);
    const [knowledge, setKnowledge] = useState([]);
    const [stats, setStats] = useState({});
    const [filter, setFilter] = useState('');
    const [form, setForm] = useState(null);
    const [editing, setEditing] = useState(null);
    const [loading, setLoading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState('');
    const [testText, setTestText] = useState('');
    const [testResult, setTestResult] = useState(null);

    // XỬ LÝ THÔNG BÁO LỖI
    const getErrorMessage = (error) => {
        const data = error.response?.data;

        const detail =
            data?.message ||
            data?.detail ||
            (typeof data === 'string' ? data : '') ||
            error.message ||
            'Không thể kết nối máy chủ';

        const status = error.response?.status;

        return status ? `${status}: ${detail}` : detail;
    };

    // TẢI DỮ LIỆU AI
    const reload = useCallback(async () => {
        setLoading(true);
        try {
            const [i, e, k, s] = await Promise.all([
                apiClient.get(`${AI_PATH}/intents`),
                apiClient.get(`${AI_PATH}/examples`),
                apiClient.get(`${AI_PATH}/knowledge`),
                apiClient.get(`${AI_PATH}/stats`),
            ]);

            setIntents(i.data);
            setExamples(e.data);
            setKnowledge(k.data);
            setStats(s.data);

            setNotice('');
        } catch (err) {
            setNotice(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        reload();
    }, [reload]);

    // MỞ FORM THÊM / CẬP NHẬT
    const openForm = (item = null) => {
        setEditing(item);

        setForm(
            item
                ? { ...item }
                : {
                      ...empty[tab],
                      intentId: intents[0]?.id || '',
                  },
        );
    };

    // THÊM / CẬP NHẬT DỮ LIỆU
    const save = async () => {
        if (!form || busy) return;

        const idUser = getCurrentUserId();

        if (!idUser) {
            setNotice('Không tìm thấy ID người dùng đang đăng nhập. Vui lòng đăng nhập lại.');
            return;
        }

        if (['examples', 'knowledge'].includes(tab) && !String(form.intentId ?? '').trim()) {
            setNotice('Vui lòng chọn Intent.');
            return;
        }

        setBusy(true);

        try {
            let payload;

            if (tab === 'intents') {
                payload = {
                    code: form.code,
                    name: form.name,
                    description: form.description,
                    enabled: !!form.enabled,
                };
            } else if (tab === 'examples') {
                payload = {
                    intentId: String(form.intentId),
                    exampleText: form.exampleText,
                    verified: !!form.verified,
                };
            } else {
                payload = {
                    intentId: String(form.intentId),
                    title: form.title,
                    content: form.content,
                    systemPrompt: form.systemPrompt,
                    enabled: !!form.enabled,
                };
            }

            const requestBody = {
                ...payload,
                idUser,
            };

            if (editing) {
                await apiClient.put(`${AI_PATH}/${tab}/${editing.id}`, requestBody);
            } else {
                await apiClient.post(`${AI_PATH}/${tab}`, requestBody);
            }

            setForm(null);
            setEditing(null);

            await reload();
        } catch (err) {
            setNotice(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    // THAY ĐỔI TRẠNG THÁI
    const changeStatus = async (section, item) => {
        setBusy(true);

        try {
            await apiClient.patch(`${AI_PATH}/${section}/${item.id}/status`, null, {
                params: {
                    enabled: !item.enabled,
                },
            });

            await reload();
        } catch (err) {
            setNotice(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    // DUYỆT CÂU HỎI MẪU
    const approve = async (item) => {
        if (busy || item.verified || !item.id) return;

        const idUser = getCurrentUserId();

        if (!idUser) {
            setNotice('Không tìm thấy ID người dùng. Vui lòng đăng nhập lại.');
            return;
        }

        setBusy(true);

        try {
            await apiClient.patch(
                `${AI_PATH}/examples/${encodeURIComponent(item.id)}/approve/staffid=${encodeURIComponent(idUser)}`,
                null,
            );

            await reload();
        } catch (err) {
            setNotice(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    // XÓA DỮ LIỆU
    const remove = async (section, item) => {
        if (!window.confirm(`Xóa ${section} #${item.id}?`)) {
            return;
        }

        setBusy(true);

        try {
            await apiClient.delete(`${AI_PATH}/${section}/${item.id}`);

            await reload();
        } catch (err) {
            setNotice(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    // KIỂM THỬ AI
    const runTest = async () => {
        if (busy || !testText.trim()) return;
        setTestResult(null);
        setBusy(true);

        try {
            const response = await apiClient.post(`${AI_PATH}/test`, {
                message: testText,
                context: '{}',
            });

            setTestResult(response.data);
        } catch (err) {
            setNotice(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };
    // TÌM KIẾM VÀ LỌC DỮ LIỆU
    const current = tab === 'intents' ? intents : tab === 'examples' ? examples : knowledge;

    const filtered = current.filter((x) => JSON.stringify(x).toLowerCase().includes(filter.toLowerCase()));

    return {
        tab,
        setTab,

        intents,
        stats,

        filter,
        setFilter,

        form,
        setForm,
        editing,

        busy,
        loading,

        notice,
        setNotice,

        testText,
        setTestText,
        testResult,

        reload,
        openForm,
        save,
        changeStatus,
        approve,
        remove,
        runTest,

        filtered,
    };
}
