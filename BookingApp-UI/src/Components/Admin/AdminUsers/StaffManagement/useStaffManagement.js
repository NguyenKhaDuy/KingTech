import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../../../../Context/ToastContext.jsx';
import apiClient from '../../../../utils/apiClient';

import {
    getStaffRoles,
    ACCOUNT_STATUSES,
    getErrorMessage,
} from './staffUtils';

export default function useStaffManagement() {
    const [staffs, setStaffs] = useState([]);
    const [statuses, setStatuses] = useState(ACCOUNT_STATUSES);
    const [staffStatuses, setStaffStatuses] = useState([]);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const [modal, setModal] = useState(null);
    const [selectedStaff, setSelectedStaff] = useState(null);

    const { showToast } = useToast();

    const [loadError, setLoadError] = useState('');

    const notify = useCallback(
        (type, message) => {
            showToast(message, type);
        },
        [showToast]
    );

    const closeModal = useCallback(() => {
        setModal(null);
        setSelectedStaff(null);
    }, []);

    // LẤY DANH SÁCH NHÂN VIÊN
    const fetchStaffs = useCallback(
        async (pageNo = 1, signal) => {
            try {
                setLoading(true);
                setLoadError('');

                const response = await apiClient.get(
                    '/admin/staffs',
                    {
                        params: { pageNo },
                        signal,
                    }
                );

                if (signal?.aborted) return;

                const result = response.data;

                const pages = Number(result.total_page) || 0;

                if (pages > 0 && pageNo > pages) {
                    setPage(pages);
                    return;
                }

                setStaffs(
                    Array.isArray(result.data)
                        ? result.data
                        : []
                );

                setTotalPages(pages);
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    signal?.aborted
                ) {
                    return;
                }

                setLoadError(getErrorMessage(error));

                notify(
                    'error',
                    'Không thể tải danh sách nhân viên.'
                );
            } finally {
                if (!signal?.aborted) {
                    setLoading(false);
                }
            }
        },
        [notify]
    );

    // LẤY TRẠNG THÁI TÀI KHOẢN
    const fetchStatuses = useCallback(async () => {
        try {
            const response = await apiClient.get(
                '/admin/status/account'
            );

            const data = response.data;

            setStatuses(
                Array.isArray(data)
                    ? data.filter((status) =>
                          ACCOUNT_STATUSES.includes(status)
                      )
                    : ACCOUNT_STATUSES
            );
        } catch (error) {
            notify(
                'error',
                'Không thể tải trạng thái tài khoản.'
            );
        }
    }, [notify]);

    useEffect(() => {
        const controller = new AbortController();

        fetchStaffs(page, controller.signal);

        return () => controller.abort();
    }, [page, fetchStaffs]);

    // LẤY TRẠNG THÁI NHÂN VIÊN
    const fetchStaffStatuses = useCallback(async () => {
        try {
            const response = await apiClient.get('/status/');

            const data = response.data?.data;

            if (!Array.isArray(data)) {
                throw new Error(
                    'Dữ liệu trạng thái không hợp lệ'
                );
            }

            setStaffStatuses(
                data.filter(
                    (item) => item?.id_status && item?.nameStatus
                )
            );
        } catch (error) {
            notify(
                'error',
                'Không thể tải trạng thái nhân viên: ' +
                    getErrorMessage(error)
            );
        }
    }, [notify]);

    useEffect(() => {
        fetchStatuses();
        fetchStaffStatuses();
    }, [fetchStatuses, fetchStaffStatuses]);

    // XEM CHI TIẾT NHÂN VIÊN
    const handleOpenDetail = async (staff, mode) => {
        if (detailLoading) return;

        try {
            setDetailLoading(true);

            const id =
                staff.idStaff ||
                staff.id_staff ||
                staff.id_user;

            const response = await apiClient.get(
                `/admin/staff/id=${encodeURIComponent(id)}`
            );

            const detail =
                response.data?.data ?? response.data;

            if (
                !detail ||
                typeof detail !== 'object' ||
                Array.isArray(detail) ||
                !detail.id_user
            ) {
                throw new Error(
                    'Dữ liệu chi tiết nhân viên không hợp lệ'
                );
            }

            setSelectedStaff({
                ...staff,
                ...detail,
                idStaff: detail.id_user,

                roleDTOS: getStaffRoles(
                    Array.isArray(detail.roleDTOS)
                        ? detail
                        : staff
                ),
            });

            setModal(mode);
        } catch (error) {
            notify('error', getErrorMessage(error));
        } finally {
            setDetailLoading(false);
        }
    };

    // XÓA NHÂN VIÊN
    const handleDelete = async () => {
        if (!selectedStaff || deleting) return;

        try {
            setDeleting(true);

            const id =
                selectedStaff.idStaff ||
                selectedStaff.id_staff ||
                selectedStaff.id_user;

            const response = await apiClient.delete(
                `/admin/staff/id=${encodeURIComponent(id)}`
            );

            closeModal();

            notify(
                'success',
                response.data?.message ||
                    'Xóa nhân viên thành công.'
            );

            if (staffs.length === 1 && page > 1) {
                setPage(page - 1);
            } else {
                await fetchStaffs(page);
            }
        } catch (error) {
            notify('error', getErrorMessage(error));
        } finally {
            setDeleting(false);
        }
    };

    // SAU KHI THÊM HOẶC CẬP NHẬT THÀNH CÔNG
    const handleSuccess = (message) => {
        const adding = modal === 'add';

        closeModal();

        notify('success', message);

        if (adding && page !== 1) {
            setPage(1);
        } else {
            fetchStaffs(page);
        }
    };

    // TÌM KIẾM VÀ LỌC NHÂN VIÊN
    const filteredStaffs = staffs.filter((staff) => {
        const keyword = search.trim().toLowerCase();

        const searchableFields = [
            staff.full_name,
            staff.email,
            staff.phone_number,
            staff.position,
            staff.department,
            staff.id_user,
            staff.idStaff,
            staff.id_staff,
        ];

        const matchesSearch = searchableFields.some((field) =>
            String(field || '')
                .toLowerCase()
                .includes(keyword)
        );

        const matchesStatus =
            statusFilter === 'ALL' ||
            staff.statusAccount === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return {
        staffs,
        statuses,
        staffStatuses,

        page,
        setPage,
        totalPages,

        loading,
        detailLoading,
        deleting,

        search,
        setSearch,

        statusFilter,
        setStatusFilter,

        modal,
        setModal,

        selectedStaff,
        setSelectedStaff,

        loadError,

        notify,
        closeModal,

        fetchStaffs,
        fetchStatuses,
        fetchStaffStatuses,

        handleOpenDetail,
        handleDelete,
        handleSuccess,

        filteredStaffs,
    };
}