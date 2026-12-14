'use client'

import React, { useState } from "react";
import { ButtonSky } from "@/components/Global/Button/button";
import { LoadingButtonClip } from "@/components/Global/Loading";
import { getMonthKey } from "@/lib/months";
import { getSessionId, notifySessionExpired } from "@/lib/session";

type Level = "program" | "kegiatan" | "subkegiatan";

interface Props {
    level: Level;
    kodeOpd: string;
    nip: string;
    kode: string;
    kodeIndikator: string;
    kodeTarget: string;
    kodePagu: string;
    tahun: string;
    bulan: string;
    levelPegawai: string;
    currentValue?: string | null;
    onSuccess: (value: string) => void;
}

const FormKeteranganRenjaIndividu: React.FC<Props> = ({
    level, kodeOpd, nip, kode, kodeIndikator, kodeTarget, kodePagu,
    tahun, bulan, levelPegawai, currentValue, onSuccess,
}) => {
    const [value, setValue] = useState(currentValue ?? "");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        const normalizedBulan = getMonthKey(bulan);
        const sessionId = getSessionId();
        if (!normalizedBulan || !sessionId) {
            alert(!normalizedBulan ? "Bulan tidak valid." : "Silakan login terlebih dahulu.");
            return;
        }

        const kodeField = level === "program"
            ? "kodeProgram"
            : level === "kegiatan" ? "kodeKegiatan" : "kodeSubKegiatan";
        const endpoint = `/api/v1/realisasi/renja_individu/${level}/keterangan`;
        setLoading(true);
        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json", "X-Session-Id": sessionId },
                credentials: "include",
                body: JSON.stringify({
                    kodeOpd, nip, [kodeField]: kode, kodeIndikator, kodeTarget, kodePagu,
                    tahun, bulan: normalizedBulan, levelPegawai: levelPegawai.trim().toLowerCase(), keterangan: value,
                }),
            });
            if (response.status === 401 || response.status === 403) {
                notifySessionExpired();
                throw new Error("Session habis, silakan login kembali.");
            }
            if (!response.ok) throw new Error("Gagal menyimpan keterangan");
            onSuccess(value);
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan saat menyimpan keterangan");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="uppercase text-xs font-bold text-gray-700">Keterangan</label>
            <textarea
                className="w-full border rounded px-2 py-1 text-sm min-h-[100px]"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="Masukkan keterangan..."
            />
            <ButtonSky className="w-full mt-3" type="submit" disabled={loading}>
                {loading ? <span className="flex items-center justify-center gap-2"><LoadingButtonClip /> Menyimpan...</span> : "Simpan"}
            </ButtonSky>
        </form>
    );
};

export default FormKeteranganRenjaIndividu;
