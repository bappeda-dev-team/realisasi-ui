'use client'

import React, { useState } from 'react';
import { ButtonSky } from '@/components/Global/Button/button';
import { LoadingButtonClip } from '@/components/Global/Loading';
import { getMonthKey } from '@/lib/months';
import { getSessionId, notifySessionExpired } from '@/lib/session';

interface FormKeteranganRenaksiIndividuProps {
    renaksiId: string;
    targetId: string;
    tahun: string;
    bulan: string;
    levelPegawai: string;
    nip: string;
    currentValue: string;
    kodeOpd: string;
    kodeRekin: string;
    onSuccess: () => void;
}

const FormKeteranganRenaksiIndividu: React.FC<FormKeteranganRenaksiIndividuProps> = ({
    renaksiId, targetId, tahun, bulan, levelPegawai, nip, currentValue,
    kodeOpd, kodeRekin, onSuccess,
}) => {
    const [value, setValue] = useState(currentValue === '-' ? '' : (currentValue ?? ''));
    const [loading, setLoading] = useState(false);
    const normalizedBulan = getMonthKey(bulan);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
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
            const response = await fetch('/api/v1/realisasi/renaksi_individu/keterangan', {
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
                    bulan: normalizedBulan,
                    levelPegawai,
                    kodeRekin,
                    kodeRenaksi: renaksiId,
                    kodePelaksanaan: targetId,
                    keterangan: value,
                }),
            });

            if (response.status === 401 || response.status === 403) {
                notifySessionExpired();
                throw new Error('Session habis, silakan login kembali.');
            }
            if (!response.ok) throw new Error('Gagal menyimpan keterangan');
            onSuccess();
        } catch (error) {
            alert('Terjadi kesalahan saat menyimpan keterangan');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="uppercase text-xs font-bold text-gray-700">Keterangan</label>
            <textarea
                className="w-full border rounded px-2 py-1 text-sm min-h-25"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Masukkan keterangan..."
            />
            <ButtonSky className="w-full mt-3" type="submit" disabled={loading}>
                {loading ? (
                    <span className="flex items-center justify-center gap-2">
                        <LoadingButtonClip />
                        Menyimpan...
                    </span>
                ) : 'Simpan'}
            </ButtonSky>
        </form>
    );
};

export default FormKeteranganRenaksiIndividu;
