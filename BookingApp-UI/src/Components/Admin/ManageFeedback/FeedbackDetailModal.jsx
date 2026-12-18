import React from 'react';
import FeedbackDetailHeader from './FeedbackDetailHeader';
import FeedbackDetailLoading from './FeedbackDetailLoading';
import CustomerInfo from './CustomerInfo';
import FeedbackContent from './FeedbackContent';
import FeedbackReply from './FeedbackReply';
export default function FeedbackDetailModal(props) {
    return (
        <div className="fixed inset-0 z-[9999] !mt-0 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Chi tiết phản hồi"
                className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            >
                <FeedbackDetailHeader {...props} />
                <div className="min-h-0 space-y-4 overflow-y-auto bg-slate-50 p-5">
                    {props.loadingDetail ? (
                        <FeedbackDetailLoading />
                    ) : (
                        props.selected && (
                            <>
                                <CustomerInfo {...props} />
                                <FeedbackContent {...props} />
                                <FeedbackReply {...props} />
                            </>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}
