"use client";

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ButtonRed } from "@/components/Global/Button/button";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children?: React.ReactNode;
    maxWidthClass?: string;
    headerAction?: React.ReactNode;
}

export function FormModal({ isOpen, onClose, title, children, maxWidthClass = "max-w-md", headerAction }: ModalProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="fixed inset-0 bg-black opacity-30" onClick={onClose}></div>
            <div className={`bg-white rounded-lg p-8 z-10 w-full ${maxWidthClass}`}>
                <div className="flex w-full items-center justify-between gap-4 py-2 my-2 border-b">
                    <h1 className="text-xl uppercase">{title}</h1>
                    {headerAction}
                </div>
                {children}
                <ButtonRed className="w-full mt-5" type="button" onClick={onClose}>
                    Batal
                </ButtonRed>
            </div>
        </div>,
        document.body
    )
}
