import React from 'react';
import { Layers, BookOpen, FileText } from 'lucide-react';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import useManageLevel from './useManageLevel';
import LevelHeader from './LevelHeader';
import LevelTable from './LevelTable';
import LevelPagination from './LevelPagination';
import LevelFormModal from './LevelFormModal';
import DeleteLevelModal from './DeleteLevelModal';
export default function ManageLevel() {
    const state = useManageLevel();
    const stats = [
        ['Cấp bậc trên trang', state.levels.length, Layers, 'bg-orange-50 text-orange-600'],
        [
            'Có mô tả trên trang',
            state.levels.filter((l) => String(l.description ?? '').trim()).length,
            FileText,
            'bg-emerald-50 text-emerald-600',
        ],
        ['Tổng số trang', state.totalPages, BookOpen, 'bg-blue-50 text-blue-600'],
    ];
    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
            <div className="mx-auto max-w-[1440px] space-y-5">
                <LevelHeader {...state} />
                <div className="grid gap-4 sm:grid-cols-3">
                    {stats.map(([label, value, Icon, color]) => (
                        <div
                            key={label}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div>
                                <p className="text-sm font-medium text-slate-500">{label}</p>
                                <p className="mt-2 text-3xl font-bold text-slate-800">{state.loading ? '—' : value}</p>
                            </div>
                            <span className={'rounded-xl p-3 ' + color}>
                                <Icon size={24} />
                            </span>
                        </div>
                    ))}
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <LevelTable {...state} />
                    <LevelPagination {...state} />
                </div>
            </div>
            <LoadingOverlay show={state.loading && !state.modalOpen && state.confirmDeleteId === null} />
            {state.confirmDeleteId !== null && <DeleteLevelModal {...state} />}{' '}
            {state.modalOpen && <LevelFormModal {...state} />}
        </div>
    );
}
