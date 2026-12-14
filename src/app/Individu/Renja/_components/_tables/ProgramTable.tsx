'use client'

import React, { useEffect, useState } from "react";
import { ButtonGreenBorder, ButtonSky } from "@/components/Global/Button/button";
import { TbRefresh } from "react-icons/tb";
import { FormModal } from "@/components/Global/Modal";
import { LoadingBeat } from "@/components/Global/Loading";
import { useFilterContext } from "@/context/FilterContext";
import { useUserContext } from "@/context/UserContext";
import { useFetchData } from "@/hooks/useFetchData";
import { getMonthKey, getMonthName } from "@/lib/months";
import { DEFAULT_JENIS_REALISASI } from "@/lib/jenis-realisasi";
import { formatPercentageText } from "@/lib/formatPercentageText";
import CapaianKeterangan from "@/components/Global/CapaianKeterangan";
import { getHeaderColor, getHeaderFillColor, getEffectiveUserLevel } from "@/lib/userLevelStyle";
import {
    RenjaTarget,
    JenisRealisasiValue,
} from "@/types";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import FormRealisasiRenjaTargetIndividuProgram from "../_modals/FormRealisasiRenjaTargetIndividuProgram";
import FormFaktorPenunjangRenjaIndividuProgram from "../_modals/faktor-penunjang/FormFaktorPenunjangRenjaIndividuProgram";
import FormFaktorPenghambatRenjaIndividuProgram from "../_modals/faktor-penghambat/FormFaktorPenghambatRenjaIndividuProgram";
import FormKeteranganRenjaIndividu from "../_modals/FormKeteranganRenjaIndividu";
import { ROLES } from "@/constants/roles";
import { canEditIndividuRenjaRealisasi } from "@/lib/rbac";
import { getSessionId } from '@/lib/session';

interface RenjaRow {
    id: string | number;
    renja: string;
    nama_pegawai: string;
    nip: string;
    kodeRenja: string;
    jenisRenja: string;
    indikator: string;
    indikatorNull?: boolean;
    kodePk?: string;
    targets: RenjaTarget[];
}

const ProgramTable = () => {
    const [rows, setRows] = useState<RenjaRow[]>([]);
    const [selectedRow, setSelectedRow] = useState<RenjaRow | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
    const [pdfFileName, setPdfFileName] = useState<string>("renja-individu-program.pdf");
    const [previewDoc, setPreviewDoc] = useState<jsPDF | null>(null);
    const [modalType, setModalType] = useState<'target' | 'pagu'>('target');
    const [selectedFaktorRow, setSelectedFaktorRow] = useState<RenjaRow | null>(null);
    const [isFaktorPenunjangModalOpen, setIsFaktorPenunjangModalOpen] = useState(false);
    const [isFaktorPenghambatModalOpen, setIsFaktorPenghambatModalOpen] = useState(false);
    const [isKeteranganModalOpen, setIsKeteranganModalOpen] = useState(false);
    const [selectedKeteranganRow, setSelectedKeteranganRow] = useState<RenjaRow | null>(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

    const { tahun: selectedTahun, activatedDinas, activatedTahun, activatedBulan, namaDinas, activatedLevelRole, activatedNamaPegawai } = useFilterContext();
    const { user } = useUserContext();
    const canBypassNip = user?.roles.includes(ROLES.SUPER_ADMIN) || user?.roles.includes(ROLES.ADMIN_OPD);
    const isOpdScopedView = canBypassNip && Boolean(activatedDinas);
    const canEditRealisasi = canEditIndividuRenjaRealisasi(user, activatedLevelRole) && !isOpdScopedView;

    const effectiveLevel = getEffectiveUserLevel(user, activatedLevelRole);
    const levelPegawai = (activatedLevelRole || effectiveLevel || "").toLowerCase();
    const headerColor = getHeaderColor(effectiveLevel);
    const headerFillColor = getHeaderFillColor(effectiveLevel);

    const bulanKey = getMonthKey(activatedBulan);
    const bulanName = getMonthName(activatedBulan);

    // Determine kodeOpd for the program endpoint
    const kodeOpd = activatedDinas || user?.kode_opd || null;
    const effectiveNip = (isOpdScopedView ? activatedNamaPegawai : user?.nip) ?? null;

    let apiUrl = null;
    if (kodeOpd && activatedTahun && bulanKey && effectiveNip) {
        const safeNip = effectiveNip.replace(/-$/, "");
        apiUrl = `/api/v1/realisasi/renja_individu/program/kodeOpd/${encodeURIComponent(kodeOpd)}/nip/${encodeURIComponent(safeNip)}/tahun/${encodeURIComponent(activatedTahun)}/levelPegawai/${encodeURIComponent(levelPegawai)}/penetapan?bulan=${encodeURIComponent(bulanKey)}`;
    }

    const { data, loading, error, refetch } = useFetchData<any>({
        url: apiUrl,
    });

    useEffect(() => {
        if (!activatedTahun || !bulanKey) {
            setRows([]);
            return;
        }

        if (!data) {
            setRows([]);
            return;
        }

        if (Array.isArray(data)) {
            setRows(
                data.map((item: any) => ({
                    id: item.id,
                    renja: item.program ?? "-",
                    nama_pegawai: item.nip ?? "-",
                    nip: item.nip ?? "-",
                    kodeRenja: item.kodeProgram ?? "-",
                    jenisRenja: "PROGRAM",
                    indikator: item.indikator ?? "-",
                    indikatorNull: Array.isArray(item.indikator) ? item.indikator.length === 0 : !item.indikator,
                    targets: [{
                        targetRealisasiId: item.id ?? null,
                        renjaId: item.kodeProgram ?? "",
                        renja: item.program ?? "-",
                        kodeRenja: item.kodeProgram ?? "-",
                        jenisRenja: "PROGRAM",
                        nip: item.nip ?? "-",
                        idIndikator: item.kodeIndikator ?? "",
                        indikator: item.indikator ?? "-",
                        targetId: item.kodeTarget ?? "",
                        target: String(item.target ?? "-"),
                         realisasi: item.realisasi ?? null,
                        satuan: "%",
                        tahun: String(item.tahun ?? activatedTahun ?? ""),
                        bulan: item.bulan ?? bulanName ?? undefined,
                        jenisRealisasi: (item.jenisRealisasi as JenisRealisasiValue) ?? null,
                         capaian: item.capaian != null ? String(item.capaian) : "-",
                         keteranganCapaian: item.keteranganCapaian ?? "-",
                         keterangan: item.keterangan ?? null,
                        pagu: item.pagu ?? null,
                        realisasiPagu: item.realisasiPagu ?? null,
                        satuanPagu: "Rupiah",
                        capaianPagu: item.capaianPagu != null ? String(item.capaianPagu) : "-",
                        keteranganCapaianPagu: item.keteranganCapaianPagu ?? "-",
                        faktorPenunjang: item.faktorPenunjang ?? null,
                        faktorPenghambat: item.faktorPenghambat ?? null,
                        kodeOpd: item.kodeOpd ?? kodeOpd ?? "",
                        kodePagu: item.kodePagu ?? "",
                        targetRealisasi: item.target ?? 0,
                        buktiPendukung: item.buktiPendukung ?? null,
                        keteranganBuktiPendukung: item.keteranganBuktiPendukung ?? null,
                    }],
                }))
            );
            return;
        }

        setRows(
            (data.renjas ?? []).flatMap((renjaItem: any) => {
                const backendNamaPegawai = renjaItem.nama_pegawai?.trim() || data.nama?.trim();
                const fallbackNamaPegawai = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.username || "-";
                const namaPegawai = backendNamaPegawai || fallbackNamaPegawai;
                const nipPegawai = renjaItem.pegawai_id || data.pegawai_id || user?.nip || "-";

                const indikatorPrograms = renjaItem.indikator_programs ?? [];

                if (indikatorPrograms.length === 0) {
                    return [{
                        id: renjaItem.kode_pk ? `${renjaItem.kode_pk}_empty` : `empty_${renjaItem.kode_program || Math.random()}`,
                        renja: renjaItem.nama_program ?? "-",
                        nama_pegawai: namaPegawai,
                        nip: nipPegawai,
                        kodeRenja: renjaItem.kode_program ?? "-",
                        jenisRenja: "PROGRAM",
                        indikator: "-",
                        indikatorNull: true,
                        kodePk: renjaItem.kode_pk || undefined,
                        targets: [{
                            targetRealisasiId: null,
                            renjaId: renjaItem.kode_program ?? "",
                            renja: renjaItem.nama_program ?? "-",
                            kodeRenja: renjaItem.kode_program ?? "-",
                            jenisRenja: "PROGRAM",
                            nip: nipPegawai,
                            idIndikator: "",
                            indikator: "-",
                            targetId: "",
                            target: "-",
                            realisasi: 0,
                            satuan: "%",
                            tahun: String(data.tahun_aktif ?? activatedTahun ?? ""),
                            bulan: bulanName ?? undefined,
                            jenisRealisasi: DEFAULT_JENIS_REALISASI,
                             capaian: "-",
                             keteranganCapaian: "-",
                             keterangan: null,
                            pagu: renjaItem.pagu_program ?? null,
                            realisasiPagu: null,
                            satuanPagu: "Rupiah",
                            capaianPagu: "-",
                            keteranganCapaianPagu: "-",
                            faktorPenunjang: null,
                            faktorPenghambat: null,
                            kodeOpd: data.kode_opd ?? kodeOpd ?? "",
                            kodePagu: renjaItem.kode_pagu_program ?? "",
                            targetRealisasi: 0,
                            buktiPendukung: null,
                            keteranganBuktiPendukung: null,
                            kodePk: renjaItem.kode_pk || undefined,
                        }],
                    }];
                }

                return indikatorPrograms.map((indikator: any, indIndex: number) => {
                    let targets: RenjaTarget[] = (indikator.targets ?? []).map((t: any) => ({
                        targetRealisasiId: t.id ?? null,
                        renjaId: renjaItem.kode_program ?? "",
                        renja: renjaItem.nama_program ?? "-",
                        kodeRenja: renjaItem.kode_program ?? "-",
                        jenisRenja: "PROGRAM",
                        nip: nipPegawai,
                        idIndikator: indikator.kode_indikator ?? "",
                        indikator: indikator.indikator ?? "-",
                        targetId: t.kode_target ?? "",
                        target: String(t.target ?? "-"),
                         realisasi: t.realisasi_target ?? null,
                        satuan: t.satuan ?? "%",
                        tahun: String(t.tahun ?? data.tahun_aktif ?? activatedTahun ?? ""),
                        bulan: bulanName ?? undefined,
                        jenisRealisasi: (t.jenis_realisasi as JenisRealisasiValue) ?? null,
                         capaian: t.capaian_target != null ? String(t.capaian_target) : "-",
                         keteranganCapaian: t.keterangan_capaian_target ?? "-",
                         keterangan: t.keterangan ?? null,
                        pagu: renjaItem.pagu_program ?? null,
                        realisasiPagu: t.realisasi_pagu ?? null,
                        satuanPagu: "Rupiah",
                        capaianPagu: t.capaian_pagu != null ? String(t.capaian_pagu) : "-",
                        keteranganCapaianPagu: t.keterangan_capaian_pagu ?? "-",
                        faktorPenunjang: t.faktor_penunjang ?? null,
                        faktorPenghambat: t.faktor_penghambat ?? null,
                        kodeOpd: data.kode_opd ?? kodeOpd ?? "",
                        kodePagu: renjaItem.kode_pagu_program ?? "",
                        targetRealisasi: t.target ?? 0,
                        buktiPendukung: t.bukti_pendukung ?? null,
                        keteranganBuktiPendukung: t.keterangan_bukti_pendukung ?? null,
                        kodePk: renjaItem.kode_pk || undefined,
                    }));

                    if (targets.length === 0) {
                        targets = [{
                            targetRealisasiId: null,
                            renjaId: renjaItem.kode_program ?? "",
                            renja: renjaItem.nama_program ?? "-",
                            kodeRenja: renjaItem.kode_program ?? "-",
                            jenisRenja: "PROGRAM",
                            nip: nipPegawai,
                            idIndikator: indikator.kode_indikator ?? "",
                            indikator: indikator.indikator ?? "-",
                            targetId: "",
                            target: "-",
                            realisasi: 0,
                            satuan: "%",
                            tahun: String(data.tahun_aktif ?? activatedTahun ?? ""),
                            bulan: bulanName ?? undefined,
                            jenisRealisasi: DEFAULT_JENIS_REALISASI,
                             capaian: "-",
                             keteranganCapaian: "-",
                             keterangan: null,
                            pagu: renjaItem.pagu_program ?? null,
                            realisasiPagu: null,
                            satuanPagu: "Rupiah",
                            capaianPagu: "-",
                            keteranganCapaianPagu: "-",
                            faktorPenunjang: null,
                            faktorPenghambat: null,
                            kodeOpd: data.kode_opd ?? kodeOpd ?? "",
                            kodePagu: renjaItem.kode_pagu_program ?? "",
                            targetRealisasi: 0,
                            buktiPendukung: null,
                            keteranganBuktiPendukung: null,
                            kodePk: renjaItem.kode_pk || undefined,
                        }];
                    }

                    return {
                        id: renjaItem.kode_pk ? `${renjaItem.kode_pk}_${indikator.id || indIndex}` : (indikator.id || indIndex),
                        renja: renjaItem.nama_program ?? "-",
                        nama_pegawai: namaPegawai,
                        nip: nipPegawai,
                        kodeRenja: renjaItem.kode_program ?? "-",
                        jenisRenja: "PROGRAM",
                        indikator: indikator.indikator ?? "-",
                        kodePk: renjaItem.kode_pk || undefined,
                        targets,
                    };
                });
            })
        );
    }, [data, user, activatedTahun, bulanKey, bulanName, kodeOpd]);

    const openModal = (row: RenjaRow, type: 'target' | 'pagu' = 'target') => {
        if (!canEditRealisasi) return;
        setSelectedRow(row);
        setModalType(type);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedRow(null);
        setModalType('target');
    };

    const handleOpenFaktorPenunjang = (row: RenjaRow) => {
        if (!canEditRealisasi) return;
        setSelectedFaktorRow(row);
        setIsFaktorPenunjangModalOpen(true);
    };

    const handleCloseFaktorPenunjang = () => {
        setIsFaktorPenunjangModalOpen(false);
        setSelectedFaktorRow(null);
    };

    const handleOpenFaktorPenghambat = (row: RenjaRow) => {
        if (!canEditRealisasi) return;
        setSelectedFaktorRow(row);
        setIsFaktorPenghambatModalOpen(true);
    };

    const handleCloseFaktorPenghambat = () => {
        setIsFaktorPenghambatModalOpen(false);
        setSelectedFaktorRow(null);
    };

    const handleOpenKeterangan = (row: RenjaRow) => {
        if (!canEditRealisasi) return;
        setSelectedKeteranganRow(row);
        setIsKeteranganModalOpen(true);
    };

    const handleCloseKeterangan = () => {
        setIsKeteranganModalOpen(false);
        setSelectedKeteranganRow(null);
    };

    const handleRealisasiSuccess = (updatedTargets: RenjaTarget[]) => {
        if (!selectedRow) return;
        setRows((previous) =>
            previous.map((row) =>
                row.id === selectedRow.id ? { ...row, targets: updatedTargets } : row
            )
        );
        setIsModalOpen(false);
        setSelectedRow(null);
        refetch();
    };

    const handleSync = async () => {
        const nipToSync = effectiveNip?.replace(/-$/, "");
        if (!nipToSync || !kodeOpd || !activatedTahun || !bulanKey) return;

        setIsSyncing(true);
        try {
            const sessionId = getSessionId();
            const response = await fetch(`/api/v1/realisasi/renja_individu/nip/${encodeURIComponent(nipToSync)}/kodeOpd/${encodeURIComponent(kodeOpd)}/tahun/${encodeURIComponent(activatedTahun)}/levelPegawai/${encodeURIComponent(levelPegawai)}/sync/penetapan?bulan=${encodeURIComponent(bulanKey)}`, {
                method: "POST",
                headers: {
                    "X-Session-Id": sessionId ?? "",
                },
            });
            if (!response.ok) {
                console.error("Failed to sync data");
            }
            if (refetch) {
                await refetch();
            }
        } catch (error) {
            console.error("Error during sync:", error);
        } finally {
            setIsSyncing(false);
        }
    };

    const renderSyncButton = () => {
        const nipToSync = effectiveNip?.replace(/-$/, "");
        const canSync = nipToSync && kodeOpd && activatedTahun && bulanKey;

        return (
            <div className="flex justify-end gap-4 mb-2 mr-2 mt-2">
                <ButtonSky className="px-5 py-2 text-base font-medium" onClick={() => setIsSyncModalOpen(true)} disabled={!canSync || isSyncing || loading}>
                    {isSyncing ? (
                        <div className="flex items-center gap-2">
                            <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                            <span>Syncing...</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <TbRefresh size={20} />
                            <span>Sinkronisasi</span>
                        </div>
                    )}
                </ButtonSky>
                <button type="button" onClick={handleOpenPrintPreview} className="rounded-lg border border-emerald-500 px-5 py-2 text-base font-medium text-emerald-700 hover:bg-emerald-50">
                    Cetak
                </button>
            </div>
        );
    };

    const formatRupiah = (value: number | null | undefined): string => {
        if (value == null) return "-";
        return value.toLocaleString('id-ID');
    };

    const createPdfDocument = () => {
        const doc = new jsPDF({
            orientation: "landscape",
            unit: "pt",
            format: "a3",
        });

        const periodLabel = `${activatedTahun} - ${bulanName}`;
        const opdTitle = namaDinas ? ` - ${namaDinas}` : "";

        doc.setFontSize(14);
        doc.text(`Renja Individu (Program)${opdTitle}`, 40, 40);
        doc.setFontSize(10);
        doc.text(`Periode: ${periodLabel}`, 40, 58);

        const tableHead: any[] = [
            [
                { content: "No", rowSpan: 2 },
                { content: "Nama/NIP", rowSpan: 2 },
                { content: "Program", rowSpan: 2 },
                { content: "Indikator", rowSpan: 2 },
                { content: `Renja Program ${activatedTahun} - ${bulanName}`, colSpan: 5 },
                { content: "Faktor Penunjang", rowSpan: 2 },
                { content: "Faktor Penghambat", rowSpan: 2 },
            ],
            [
                "Target (%)",
                "Realisasi (%)",
                "Capaian (%)",
                "Keterangan Capaian",
                "Pagu (Rp.)",
            ],
        ];

        const tableBody: any[] = [];

        rows.forEach((row, index) => {
            const targets = row.targets.length ? row.targets : [null];

            targets.forEach((target, targetIndex) => {
                const detailRow = [
                    target?.target || "-",
                    target?.realisasi ?? "-",
                    formatPercentageText(target?.capaian || "-").replace(/%$/, ""),
                    formatPercentageText(target?.keteranganCapaian || "-"),
                    formatRupiah(target?.pagu),
                    target?.faktorPenunjang || "-",
                    target?.faktorPenghambat || "-",
                ];

                if (targetIndex === 0) {
                    tableBody.push([
                        { content: index + 1, rowSpan: targets.length },
                        { content: `${row.nama_pegawai || user?.firstName || "-"} \n (${row.nip || "-"})`, rowSpan: targets.length },
                        { content: `${row.renja || "-"} \n (${row.kodeRenja || "-"})${row.kodePk ? ` \n [PK: ${row.kodePk}]` : ""}`, rowSpan: targets.length },
                        { content: row.indikator || "-", rowSpan: targets.length },
                        ...detailRow,
                    ]);
                    return;
                }

                tableBody.push(detailRow);
            });
        });

        autoTable(doc, {
            head: tableHead,
            body: tableBody,
            startY: 72,
            styles: {
                fontSize: 8,
                cellPadding: 3,
                lineColor: [16, 185, 129],
                lineWidth: 0.5,
                textColor: [31, 41, 55],
                valign: "top",
                overflow: "linebreak",
            },
            headStyles: {
                fillColor: headerFillColor,
                textColor: [255, 255, 255],
                fontStyle: "bold",
                halign: "center",
                valign: "middle",
                lineColor: [255, 255, 255],
                lineWidth: 0.5,
            },
            columnStyles: {
                0: { cellWidth: 26, halign: "center" },
                1: { cellWidth: 100 },
                2: { cellWidth: 118 },
                3: { cellWidth: 128 },
                4: { cellWidth: 48, halign: "center" },
                5: { cellWidth: 52, halign: "center" },
                6: { cellWidth: 46, halign: "center" },
                7: { cellWidth: 50, halign: "center" },
                8: { cellWidth: 80 },
                9: { cellWidth: 140 },
                10: { cellWidth: 140 },
            },
            tableWidth: "wrap",
            margin: { top: 72, right: 40, bottom: 40, left: 40 },
            theme: "grid",
        });

        const safeMonthLabel = String(bulanName || "bulan").replace(/\s+/g, "-").toLowerCase();
        const safeYearLabel = String(activatedTahun || "tahun").replace(/\s+/g, "-").toLowerCase();
        const fileName = `renja-individu-program-${safeYearLabel}-${safeMonthLabel}.pdf`;
        return { doc, fileName };
    };

    const handleOpenPrintPreview = () => {
        const { doc, fileName } = createPdfDocument();
        const previewUrl = String(doc.output("bloburl"));

        if (pdfPreviewUrl) {
            URL.revokeObjectURL(pdfPreviewUrl);
        }

        setPreviewDoc(doc);
        setPdfFileName(fileName);
        setPdfPreviewUrl(previewUrl);
        setIsPrintPreviewOpen(true);
    };

    const handleClosePrintPreview = () => {
        if (pdfPreviewUrl) {
            URL.revokeObjectURL(pdfPreviewUrl);
        }

        setIsPrintPreviewOpen(false);
        setPdfPreviewUrl(null);
        setPreviewDoc(null);
    };


    const handleDownloadPdf = () => {
        if (!previewDoc) return;
        previewDoc.save(pdfFileName);
    };

    return (
        <>
            <div className="m-2 rounded-t-xl">
                <div className="flex justify-between items-center px-4 py-3">
                    <h3 className="font-semibold text-gray-800">Renja Individu (Program)</h3>
                </div>
                {renderSyncButton()}
                {loading ? (
                    <div className="rounded border border-emerald-200 px-4 py-6 text-center">
                        <LoadingBeat loading={true} />
                        <p className="text-sm text-gray-600 mt-2">
                            Memuat data renja program individu...
                        </p>
                    </div>
                ) : error ? (
                    <div className="rounded border border-red-300 px-4 py-6 text-center text-sm text-red-700">
                        Gagal memuat data renja: {error}
                    </div>
                ) : rows.length ? (
                    <div className="overflow-auto">
                        <table id="print-area-renja" className="w-full">
                            <thead>
                                <tr className={`text-xm ${headerColor}`}>
                                    <td rowSpan={2} className="border-r border-b px-6 py-3 max-w-[100px] text-center"><div className="flex flex-col items-center"><span>No</span><span>(1)</span></div></td>
                                    <td rowSpan={2} className="border-r border-b px-6 py-3 min-w-[200px]"><div className="flex flex-col items-center"><span>Nama/NIP</span><span>(2)</span></div></td>
                                    <td rowSpan={2} className="border-r border-b px-6 py-3 min-w-[300px]"><div className="flex flex-col items-center"><span>Program</span><span>(3)</span></div></td>
                                    <td rowSpan={2} className="border-r border-b px-6 py-3 min-w-[300px]"><div className="flex flex-col items-center"><span>Indikator</span><span>(4)</span></div></td>
                                    <th colSpan={5} className="border-l border-b px-6 py-3 min-w-[100px]">Renja</th>
                                     <th rowSpan={2} className="border-l border-b px-6 py-3 min-w-[250px] text-center"><div className="flex flex-col items-center"><span>Faktor Penunjang</span><span>(10)</span></div></th>
                                     <th rowSpan={2} className="border-l border-b px-6 py-3 min-w-[250px] text-center"><div className="flex flex-col items-center"><span>Faktor Penghambat</span><span>(11)</span></div></th>
                                     <th rowSpan={2} className="border-l border-b px-6 py-3 min-w-[180px] text-center"><div className="flex flex-col items-center"><span>Keterangan</span><span>(12)</span></div></th>
                                </tr>
                                <tr className={headerColor}>
                                    <th className="border-l border-b px-6 py-3 min-w-[80px]"><div className="flex flex-col items-center"><span>Target (%)</span><span>(5)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[100px]"><div className="flex flex-col items-center"><span>Realisasi (%)</span><span>(6)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[80px]"><div className="flex flex-col items-center"><span>Capaian (%)</span><span>(7)</span><span>(6/5*100)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[150px]"><div className="flex flex-col items-center"><span>Keterangan Capaian</span><span>(8)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[80px]"><div className="flex flex-col items-center"><span>Pagu (Rp.)</span><span>(9)</span></div></th>
                                </tr>
                            </thead>
                            <tbody>
                                 {rows.map((row, index) => {
                                     const target = row.targets[0];
                                     const hasRealisasi = target?.realisasi !== null
                                         && target?.realisasi !== undefined
                                         && String(target.realisasi).trim() !== "";
                                     return (
                                        <tr key={row.id}>
                                            <td className="border-x border-b border-emerald-500 py-4 px-3 text-center">
                                                {index + 1}
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-gray-800">{row.nama_pegawai || user?.firstName || "-"}</span>
                                                    <span className="text-sm text-gray-500">({row.nip || "-"})</span>
                                                </div>
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span>{row.renja || "-"}</span>
                                                    <span className="text-sm text-gray-500">({row.kodeRenja || "-"})</span>
                                                </div>
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4 text-left">
                                                {row.indikatorNull ? (
                                                    <span className="text-red-600 font-medium">Data indikator tidak ada / belum di isi</span>
                                                ) : (
                                                    row.indikator || "-"
                                                )}
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                {target?.target || "-"}
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                <div className="flex flex-col items-center gap-2">
                                                    <span>{target?.realisasi ?? "-"}</span>
                                                     {canEditRealisasi && (
                                                         <ButtonGreenBorder
                                                            className="w-full"
                                                            disabled={!!row.indikatorNull}
                                                            onClick={() => openModal(row, 'target')}
                                                         >
                                                             Realisasi
                                                         </ButtonGreenBorder>
                                                     )}
                                                </div>
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-11 py-4">
                                                {formatPercentageText(target?.capaian || "-").replace(/%$/, "")}
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                <CapaianKeterangan buktiPendukung={target?.buktiPendukung}>{formatPercentageText(target?.keteranganCapaian || "-")}</CapaianKeterangan>
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                {formatRupiah(target?.pagu)}
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                <div className="flex flex-col items-center gap-2">
                                                    <span>{target?.faktorPenunjang || "-"}</span>
                                                    {canEditRealisasi && (
                                                         <ButtonGreenBorder
                                                             className="w-full max-w-[120px] text-xs py-0.5"
                                                             disabled={!!row.indikatorNull || !hasRealisasi}
                                                             onClick={() => handleOpenFaktorPenunjang(row)}
                                                        >
                                                            Faktor
                                                        </ButtonGreenBorder>
                                                    )}
                                                </div>
                                            </td>
                                             <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                 <div className="flex flex-col items-center gap-2">
                                                     <span>{target?.faktorPenghambat || "-"}</span>
                                                    {canEditRealisasi && (
                                                         <ButtonGreenBorder
                                                             className="w-full max-w-[120px] text-xs py-0.5"
                                                             disabled={!!row.indikatorNull || !hasRealisasi}
                                                             onClick={() => handleOpenFaktorPenghambat(row)}
                                                        >
                                                            Faktor
                                                        </ButtonGreenBorder>
                                                     )}
                                                 </div>
                                             </td>
                                             <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                 <div className="flex flex-col items-center gap-2">
                                                     <span>{target?.keterangan || "-"}</span>
                                                     {canEditRealisasi && (
                                                         <ButtonGreenBorder
                                                             className="w-full max-w-[120px] text-xs py-0.5"
                                                             disabled={!!row.indikatorNull}
                                                             onClick={() => handleOpenKeterangan(row)}
                                                         >
                                                             Keterangan
                                                         </ButtonGreenBorder>
                                                     )}
                                                 </div>
                                             </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="rounded border border-red-200 px-4 py-6 text-center text-sm text-gray-600">
                        Data renja program individu belum di sinkronisasi atau dikunci.
                    </div>
                )}
            </div>

            {canEditRealisasi && (
                <FormModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    title={`Realisasi Renja - ${selectedRow?.nip ?? selectedRow?.renja ?? ""}`}
                >
                    <FormRealisasiRenjaTargetIndividuProgram
                        requestValues={selectedRow?.targets ?? []}
                        onClose={closeModal}
                        onSuccess={handleRealisasiSuccess}
                    />
                </FormModal>
            )}

            {canEditRealisasi && (
                <FormModal
                    isOpen={isKeteranganModalOpen}
                    onClose={handleCloseKeterangan}
                    title={`Keterangan - ${selectedKeteranganRow?.renja ?? ""}`}
                >
                    <FormKeteranganRenjaIndividu
                        level="program"
                        kodeOpd={selectedKeteranganRow?.targets[0]?.kodeOpd ?? kodeOpd ?? ""}
                        nip={selectedKeteranganRow?.nip ?? effectiveNip ?? ""}
                        kode={selectedKeteranganRow?.targets[0]?.renjaId ?? ""}
                        kodeIndikator={selectedKeteranganRow?.targets[0]?.idIndikator ?? ""}
                        kodeTarget={selectedKeteranganRow?.targets[0]?.targetId ?? ""}
                        kodePagu={selectedKeteranganRow?.targets[0]?.kodePagu ?? ""}
                        tahun={activatedTahun ?? ""}
                        bulan={bulanName ?? ""}
                        levelPegawai={levelPegawai}
                        currentValue={selectedKeteranganRow?.targets[0]?.keterangan}
                        onSuccess={(value) => {
                            if (selectedKeteranganRow) {
                                setRows((previous) => previous.map((row) => row.id === selectedKeteranganRow.id
                                    ? { ...row, targets: row.targets.map((target) => ({ ...target, keterangan: value })) }
                                    : row));
                            }
                            handleCloseKeterangan();
                            refetch();
                        }}
                    />
                </FormModal>
            )}

            {canEditRealisasi && (
                <FormModal
                    isOpen={isFaktorPenunjangModalOpen}
                    onClose={handleCloseFaktorPenunjang}
                    title={`Faktor Penunjang - ${selectedFaktorRow?.renja ?? selectedFaktorRow?.nip ?? ""}`}
                >
                    <FormFaktorPenunjangRenjaIndividuProgram
                        kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? kodeOpd ?? ""}
                        nip={selectedFaktorRow?.nip ?? effectiveNip ?? ""}
                        kode={selectedFaktorRow?.targets[0]?.renjaId ?? ""}
                        kodeIndikator={selectedFaktorRow?.targets[0]?.idIndikator ?? ""}
                        kodeTarget={selectedFaktorRow?.targets[0]?.targetId ?? ""}
                        kodePagu={selectedFaktorRow?.targets[0]?.kodePagu ?? ""}
                        tahun={activatedTahun ?? ""}
                        bulan={bulanName ?? ""}
                        levelPegawai={levelPegawai}
                        currentValue={selectedFaktorRow?.targets[0]?.faktorPenunjang ?? ""}
                        onClose={handleCloseFaktorPenunjang}
                        onSuccess={() => {
                            handleCloseFaktorPenunjang();
                            refetch();
                        }}
                    />
                </FormModal>
            )}

            {canEditRealisasi && (
                <FormModal
                    isOpen={isFaktorPenghambatModalOpen}
                    onClose={handleCloseFaktorPenghambat}
                    title={`Faktor Penghambat - ${selectedFaktorRow?.renja ?? selectedFaktorRow?.nip ?? ""}`}
                >
                    <FormFaktorPenghambatRenjaIndividuProgram
                        kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? kodeOpd ?? ""}
                        nip={selectedFaktorRow?.nip ?? effectiveNip ?? ""}
                        kode={selectedFaktorRow?.targets[0]?.renjaId ?? ""}
                        kodeIndikator={selectedFaktorRow?.targets[0]?.idIndikator ?? ""}
                        kodeTarget={selectedFaktorRow?.targets[0]?.targetId ?? ""}
                        kodePagu={selectedFaktorRow?.targets[0]?.kodePagu ?? ""}
                        tahun={activatedTahun ?? ""}
                        bulan={bulanName ?? ""}
                        levelPegawai={levelPegawai}
                        currentValue={selectedFaktorRow?.targets[0]?.faktorPenghambat ?? ""}
                        onClose={handleCloseFaktorPenghambat}
                        onSuccess={() => {
                            handleCloseFaktorPenghambat();
                            refetch();
                        }}
                    />
                </FormModal>
            )}

            {isPrintPreviewOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div
                        className="fixed inset-0 bg-black/40"
                        onClick={handleClosePrintPreview}
                    ></div>
                    <div className="relative z-10 w-[95vw] max-w-6xl rounded-lg bg-white p-4 shadow-lg">
                        <div className="mb-3 border-b pb-2">
                            <h2 className="text-lg font-semibold uppercase">Preview Cetak Renja Individu (Program)</h2>
                            <p className="text-sm text-gray-600">Periksa tampilan sebelum mengunduh PDF.</p>
                        </div>

                        <div className="h-[70vh] overflow-hidden rounded border border-gray-300">
                            {pdfPreviewUrl ? (
                                <iframe
                                    title="Preview PDF Renja Individu"
                                    src={pdfPreviewUrl}
                                    className="h-full w-full"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center text-sm text-gray-500">
                                    Gagal memuat preview PDF.
                                </div>
                            )}
                        </div>

                        <div className="mt-4 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={handleClosePrintPreview}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                                Tutup
                            </button>
                            <button
                                type="button"
                                onClick={handleDownloadPdf}
                                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700"
                            >
                                Download PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isSyncModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="fixed inset-0 bg-black/40" onClick={() => setIsSyncModalOpen(false)}></div>
                    <div className="relative z-10 w-full max-w-sm rounded-lg bg-white p-6 shadow-lg text-center">
                        <h2 className="text-xl font-semibold mb-2">Konfirmasi Sinkronisasi</h2>
                        <p className="text-gray-600 mb-6">Apakah Anda ingin melakukan sinkronisasi?</p>
                        <div className="flex justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => setIsSyncModalOpen(false)}
                                className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                            >
                                Tidak
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSyncModalOpen(false);
                                    handleSync();
                                }}
                                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
                            >
                                Ya
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ProgramTable;
