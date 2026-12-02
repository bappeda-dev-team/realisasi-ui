import React, { useEffect, useState, useMemo } from 'react';
import { ButtonSky } from '@/components/Global/Button/button';
import { FormProps, TargetRealisasiCapaian, TujuanRequest, RealisasiTujuan, TipeRealisasi } from '@/types';
import { LoadingButtonClip } from '@/components/Global/Loading';
import { useSubmitData } from '@/hooks/useSubmitData'
import { getMonthKey } from '@/lib/months';
import { DEFAULT_TIPE_REALISASI, TIPE_REALISASI_OPTIONS } from '@/lib/tipe-realisasi';
import { getSessionId, notifySessionExpired } from '@/lib/session';

const FormRealisasiTujuanPemda: React.FC<FormProps<TargetRealisasiCapaian[], RealisasiTujuan[]> & { tahun: number; bulan: string; bulanLabel?: string }> = ({
    requestValues,
    tahun,
    bulan,
    bulanLabel,
    onClose,
    onSuccess
}) => {
    const { submit, loading, error } = useSubmitData<RealisasiTujuan>({ url: `/api/v1/realisasi/tujuans` });
    const [Proses, setProses] = useState(false);
    const [formData, setFormData] = useState<TujuanRequest[]>([]);
    const [validationError, setValidationError] = useState<string | null>(null);
    const normalizedBulan = getMonthKey(bulan);

    const filteredRequestValues = useMemo(() => 
        requestValues?.filter((item) => item.tahun === (tahun ?? new Date().getFullYear()).toString()) ?? [],
        [requestValues, tahun]
    );

    // fill data awal
    useEffect(() => {
        const generatedFormData: TujuanRequest[] = filteredRequestValues.map((indikator) => {
            return ({
                targetRealisasiId: indikator.targetRealisasiId,
                kodeTujuanPemda: indikator.tujuanId,
                kodeIndikator: indikator.indikatorId,
                kodeTarget: indikator.targetId,
                realisasi: indikator.realisasiBulanan ?? indikator.realisasi,
                satuan: indikator.satuan,
                tahun: indikator.tahun,
                tipeRealisasi: indikator.tipeRealisasi ?? DEFAULT_TIPE_REALISASI,
                jenisRealisasi: null,
                bulan: (indikator.bulan || normalizedBulan) ?? '',
                buktiPendukung: indikator.buktiPendukung ?? '',
                keteranganBuktiPendukung: indikator.keteranganBuktiPendukung ?? '',
            })
        });
        setFormData(generatedFormData);
    }, [filteredRequestValues, normalizedBulan]);

    const invalidRealisasiTargets = useMemo(
        () =>
            formData.filter((item) => {
                if (typeof item.realisasi !== "number") return true;
                if (!Number.isFinite(item.realisasi)) return true;
                return item.realisasi <= 0;
            }),
        [formData],
    );

    const convertToDisplayString = (value: number | string | '' | null | undefined): string => {
        if (value === '' || value === null || value === undefined) return '';
        return value.toString().replace(/\./g, ',');
    };

    // handle saat berubah ?
    const handleChange = (kodeIndikator: string, tahun: string, kodeTarget: string, value: string) => {
        const trimmed = value.trim();
        const normalizedValue = trimmed.replace(',', '.');
        const numericReal = trimmed === '' ? '' : parseFloat(normalizedValue);

        setFormData((prev) =>
            prev.map((item) =>
                item.kodeIndikator === kodeIndikator && item.tahun === tahun && item.kodeTarget === kodeTarget
                    ? { ...item, realisasi: isNaN(Number(numericReal)) || numericReal === '' ? '' : numericReal }
                    : item
            )
        );
    };

    const handleTipeRealisasiChange = (kodeIndikator: string, tahun: string, kodeTarget: string, value: TipeRealisasi) => {
        setFormData((prev) =>
            prev.map((item) =>
                item.kodeIndikator === kodeIndikator && item.tahun === tahun && item.kodeTarget === kodeTarget
                    ? { ...item, tipeRealisasi: value }
                    : item
            )
        );
    };

    const handleUploadFile = async (kodeIndikator: string, tahun: string, kodeTarget: string, file: File) => {
        try {
            const sessionId = getSessionId();
            if (!sessionId) {
                alert("Sesi anda telah berakhir. Silakan login kembali.");
                return;
            }

            const uploadFormData = new FormData();
            uploadFormData.append("file", file);

            const res = await fetch(`/api/v1/realisasi/tujuans/upload/file`, {
                method: "POST",
                headers: {
                    "X-Session-Id": sessionId,
                },
                credentials: "include",
                body: uploadFormData,
            });

            if (!res.ok) {
                if (res.status === 401 || res.status === 403) {
                    notifySessionExpired();
                    throw new Error("Session habis, silakan login kembali.");
                }
                throw new Error("Gagal mengunggah file");
            }
            
            const data = await res.json();
            const url = data.url;

            setFormData((prev) =>
                prev.map((item) =>
                    item.kodeIndikator === kodeIndikator && item.tahun === tahun && item.kodeTarget === kodeTarget
                        ? { ...item, buktiPendukung: url }
                        : item
                )
            );
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan saat mengunggah file");
        }
    };

    const handleKeteranganChange = (kodeIndikator: string, tahun: string, kodeTarget: string, value: string) => {
        setFormData((prev) =>
            prev.map((item) =>
                item.kodeIndikator === kodeIndikator && item.tahun === tahun && item.kodeTarget === kodeTarget
                    ? { ...item, keteranganBuktiPendukung: value }
                    : item
            )
        );
    };

    // saat submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationError(null);

        if (!normalizedBulan) {
            setValidationError('Bulan tidak valid. Silakan pilih bulan aktif terlebih dahulu.');
            return;
        }

        if (invalidRealisasiTargets.length > 0) {
            setValidationError("Realisasi harus diisi dengan angka lebih dari 0 untuk semua target sebelum menyimpan.");
            return;
        }

        setProses(true);

        const results: RealisasiTujuan[] = [];
        for (const item of formData) {
            const result = await submit({ ...item, jenisRealisasi: null });
            if (result) {
                results.push(result);
            } else {
                console.error("Gagal menyimpan:", item);
            }
        }

        if (results.length > 0) {
            onClose();
            onSuccess?.(results);
        } else {
            alert("Terjadi kesalahan saat menyimpan semua data.");
        }
        setProses(false);
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-h-[70vh] overflow-y-auto">
            <div className="flex flex-col gap-3">
                {filteredRequestValues?.map((ind, index) => (
                    <div key={`${ind.indikatorId}-${ind.targetId}-${ind.tahun}-${index}`} className="border p-3 rounded-lg bg-gray-50 shadow-sm flex flex-col gap-2">
                        <div className="text-center text-xs font-semibold bg-red-500 text-white rounded py-0.5 mb-1">
                            {tahun} - {bulanLabel}
                        </div>
                        <div className="border-b pb-2">
                            <p className="text-xs font-semibold uppercase text-gray-500">Indikator:</p>
                            <p className="text-sm font-bold text-gray-800">{ind.indikator || '-'}</p>
                        </div>
                        <div>
                            <p className="uppercase text-xs font-bold text-gray-700 mb-1">
                                Target:
                            </p>
                            <p className="w-full bg-gray-200 border rounded px-2 py-1 text-sm font-medium text-gray-800">
                                {convertToDisplayString(ind.target ?? '')} {ind.satuan ?? ''}
                            </p>
                        </div>
                        <div>
                            <label className="uppercase text-xs font-bold text-gray-700 mb-1 block" htmlFor={`tipeRealisasi-${ind.indikatorId}-${ind.targetId}`}>
                                Tipe Realisasi:
                            </label>
                            {(() => {
                                const current = formData.find((f) => f.kodeIndikator === ind.indikatorId && f.tahun === ind.tahun && f.kodeTarget === ind.targetId)?.tipeRealisasi ?? DEFAULT_TIPE_REALISASI;
                                return (
                                    <>
                                        <select
                                            id={`tipeRealisasi-${ind.indikatorId}-${ind.targetId}`}
                                            className="w-full border rounded px-2 py-1 text-sm bg-white"
                                            value={current}
                                            onChange={(e) => handleTipeRealisasiChange(ind.indikatorId, ind.tahun, ind.targetId, e.target.value as TipeRealisasi)}
                                        >
                                            {TIPE_REALISASI_OPTIONS.map((option) => (
                                                <option key={option.value} value={option.value}>{option.label}</option>
                                            ))}
                                        </select>
                                    </>
                                );
                            })()}
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <div className="flex-1">
                                <label className="uppercase text-xs font-bold text-gray-700 mb-1 block" htmlFor={`realisasi-${ind.indikatorId}-${ind.targetId}`}>
                                    Realisasi:
                                </label>
                                <input
                                    id={`realisasi-${ind.indikatorId}-${ind.targetId}`}
                                    type="text"
                                    className="w-full border rounded px-2 py-1 text-sm"
                                    name={`realisasi[${ind.targetRealisasiId ?? ind.targetId}][${ind.tahun}]`}
                                    value={convertToDisplayString(formData.find((f) => f.kodeIndikator === ind.indikatorId && f.tahun === ind.tahun && f.kodeTarget === ind.targetId)?.realisasi ?? null)}
                                    onChange={(e) => handleChange(ind.indikatorId, ind.tahun, ind.targetId, e.target.value)}
                                    placeholder="Masukkan nilai realisasi..."
                                />
                            </div>
                            {normalizedBulan !== '1' &&
                                (formData.find((f) => f.kodeIndikator === ind.indikatorId && f.tahun === ind.tahun && f.kodeTarget === ind.targetId)?.tipeRealisasi ?? DEFAULT_TIPE_REALISASI) === 'KUMULATIF' && (
                                <div className="flex-1">
                                    <label className="uppercase text-xs font-bold text-gray-700 mb-1 block" htmlFor={`realisasi-kumulatif-${ind.indikatorId}-${ind.targetId}`}>
                                        Realisasi Kumulatif:
                                    </label>
                                    <input
                                        id={`realisasi-kumulatif-${ind.indikatorId}-${ind.targetId}`}
                                        type="text"
                                        className="w-full border rounded px-2 py-1 text-sm bg-gray-200"
                                        value={convertToDisplayString(ind.realisasi)}
                                        readOnly
                                        aria-label="Realisasi kumulatif"
                                    />
                                </div>
                            )}
                        </div>
                        <div>
                            <p className="uppercase text-xs font-bold text-gray-700 mb-1">
                                Satuan:
                            </p>
                            <p className="w-full bg-gray-200 border rounded px-2 py-1 text-sm font-medium text-gray-800">
                                {ind.satuan || '-'}
                            </p>
                        </div>
                        
                        <div>
                            <label className="uppercase text-xs font-bold text-gray-700 mb-1 block" htmlFor={`fileUpload-${ind.indikatorId}-${ind.targetId}`}>
                                Upload Bukti Pendukung:
                            </label>
                            <div className="flex items-center gap-2 mb-2 px-2 py-1 w-full border rounded bg-white">
                                <label className="cursor-pointer shrink-0">
                                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded text-xs hover:bg-gray-200 transition-colors border border-gray-300 inline-block font-medium">
                                        Pilih File
                                    </span>
                                    <input
                                        id={`fileUpload-${ind.indikatorId}-${ind.targetId}`}
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                handleUploadFile(ind.indikatorId, ind.tahun, ind.targetId, e.target.files[0]);
                                            }
                                        }}
                                    />
                                </label>
                                {(() => {
                                    const fileUrl = formData.find((f) => f.kodeIndikator === ind.indikatorId && f.tahun === ind.tahun && f.kodeTarget === ind.targetId)?.buktiPendukung;
                                    if (!fileUrl) return <span className="text-gray-500 text-sm truncate flex-1">Tidak ada File Yang Dipilih</span>;
                                    const rawFileName = fileUrl.split('/').pop()?.split('?')[0] || 'Lihat File';
                                    const fileName = rawFileName.replace(/^\d+-/, '');
                                    return (
                                        <a 
                                            href={fileUrl} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="text-xs bg-blue-500 text-white px-3 py-1.5 rounded hover:bg-blue-600 transition-colors inline-block truncate max-w-[200px] align-middle"
                                            title={fileName}
                                        >
                                            {fileName}
                                        </a>
                                    );
                                })()}
                            </div>
                        </div>

                        <div>
                            <label className="uppercase text-xs font-bold text-gray-700 mb-1 block" htmlFor={`keteranganUpload-${ind.indikatorId}-${ind.targetId}`}>
                                Keterangan Bukti Pendukung:
                            </label>
                            <textarea
                                id={`keteranganUpload-${ind.indikatorId}-${ind.targetId}`}
                                className="w-full border rounded px-2 py-1 text-sm"
                                rows={2}
                                value={formData.find((f) => f.kodeIndikator === ind.indikatorId && f.tahun === ind.tahun && f.kodeTarget === ind.targetId)?.keteranganBuktiPendukung ?? ''}
                                onChange={(e) => handleKeteranganChange(ind.indikatorId, ind.tahun, ind.targetId, e.target.value)}
                                placeholder="Keterangan bukti pendukung (opsional)..."
                            />
                        </div>
                    </div>
                ))}
            </div>
            {validationError ? (
                <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {validationError}
                </div>
            ) : null}
            <ButtonSky className="w-full mt-3" type="submit">
                {Proses ? (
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

export default FormRealisasiTujuanPemda;
