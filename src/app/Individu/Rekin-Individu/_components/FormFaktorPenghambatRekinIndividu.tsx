'use client'

import React, { useState } from 'react';
import { ButtonSky } from '@/components/Global/Button/button';
import { LoadingButtonClip } from '@/components/Global/Loading';
import { getMonthKey } from '@/lib/months';
import { getSessionId, notifySessionExpired } from '@/lib/session';

interface FormFaktorPenghambatRekinIndividuProps {
    kodeOpd: string;
    kodeRekin: string;
    kodeIndikator: string;
    kodeTarget: string;
    tahun: string;
    bulan: string;
    levelPegawai: string;
    nip: string;
    currentValue: string;
    onClose: () => void;
    onSuccess: (value: string) => void;
}

const FormFaktorPenghambatRekinIndividu: React.FC<FormFaktorPenghambatRekinIndividuProps> = ({
    kodeOpd,
    kodeRekin,
    kodeIndikator,
    kodeTarget,
    tahun,
    bulan,
    levelPegawai,
    nip,
    currentValue,
    onClose,
    onSuccess,
}) => {
    const [value, setValue] = useState(currentValue ?? '');
    const [loading, setLoading] = useState(false);

    const normalizedBulan = getMonthKey(bulan);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!normalizedBulan) {
            alert('Bulan tidak valid.');
            return;
        }
        const sessionId = getSessionId();
        if (!sessionId) {
            alert('Silakan login terlebih dahulu.');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch('/api/v1/realisasi/rekin/faktor-penghambat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Session-Id': sessionId,
                },
                credentials: 'include',
                body: JSON.stringify({
                    kodeOpd,
                    nip,
                    tahun,
                    levelPegawai,
                    bulan: normalizedBulan,
                    kodePkRekin: kodeRekin,
                    kodeIndikator,
                    kodeTarget,
                    faktorPenghambat: value,
                }),
            });
            if (res.status === 401 || res.status === 403) {
                notifySessionExpired();
                throw new Error('Session habis, silakan login kembali.');
            }
            if (!res.ok) throw new Error('Gagal menyimpan');
            onSuccess(value);
        } catch (err) {
            alert('Terjadi kesalahan saat menyimpan');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="uppercase text-xs font-bold text-gray-700">
                Faktor Penghambat
            </label>
            <textarea
                className="w-full border rounded px-2 py-1 text-sm min-h-[100px]"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Masukkan faktor penghambat..."
            />
            <ButtonSky className="w-full mt-3" type="submit" disabled={loading}>
                {loading ? (
                    <span className="flex items-center justify-center gap-2">
                        <LoadingButtonClip />
                        Menyimpan...
                    </span>
                ) : (
                    'Simpan'
                )}
            </ButtonSky>
        </form>
    );
};

export default FormFaktorPenghambatRekinIndividu;
