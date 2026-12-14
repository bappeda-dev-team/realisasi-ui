'use client'

import React, { useMemo, useState, useEffect } from "react";
import { ButtonGreenBorder, ButtonSky } from "@/components/Global/Button/button";
import { FormModal } from "@/components/Global/Modal";
import { LoadingBeat } from "@/components/Global/Loading";
import FormRealisasiRekinIndividu from "./_components/FormRealisasiRekinIndividu";
import FormFaktorPenunjangRekinIndividu from "./_components/FormFaktorPenunjangRekinIndividu";
import FormFaktorPenghambatRekinIndividu from "./_components/FormFaktorPenghambatRekinIndividu";
import FormKeteranganRekinIndividu from "./_components/FormKeteranganRekinIndividu";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useFilterContext } from "@/context/FilterContext";
import { useUserContext } from "@/context/UserContext";
import { useFetchData } from "@/hooks/useFetchData";
import { getMonthKey, getMonthName } from "@/lib/months";
import { formatPercentageText } from "@/lib/formatPercentageText";
import CapaianKeterangan from "@/components/Global/CapaianKeterangan";
import { RekinIndividuPenetapanResponse, RekinTarget, JenisRealisasiValue } from "@/types";
import { getEffectiveUserLevel } from "@/lib/userLevelStyle";
import { ROLES } from "@/constants/roles";
import { canEditIndividuRekinRealisasi } from "@/lib/rbac";
import { TbRefresh } from "react-icons/tb";
import { getSessionId } from "@/lib/session";

interface TableRow {
    id: number;
    rekin: string;
    nama_pegawai: string;
    nip: string;
    indikator: string;
    targets: RekinTarget[];
    indikatorNull?: boolean;
}

const getKeterangan = (item: any): string | null =>
    item?.keterangan ?? item?.keterangan_realisasi ?? item?.keteranganRealisasi ?? null;

const Table = () => {
    const { user } = useUserContext();
    const { tahun: selectedTahun, activatedDinas, activatedTahun, activatedBulan, namaDinas, activatedLevelRole, activatedNamaPegawai } = useFilterContext();
    const canBypassNip = user?.roles.includes(ROLES.SUPER_ADMIN) || user?.roles.includes(ROLES.ADMIN_OPD);
    const canEditRealisasi = canEditIndividuRekinRealisasi(user, activatedLevelRole);
    const [rows, setRows] = useState<TableRow[]>([]);
    const [selectedRow, setSelectedRow] = useState<TableRow | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
    const [pdfFileName, setPdfFileName] = useState<string>("rekin-individu.pdf");
    const [previewDoc, setPreviewDoc] = useState<jsPDF | null>(null);
    const [selectedFaktorRow, setSelectedFaktorRow] = useState<TableRow | null>(null);
    const [isFaktorPenunjangModalOpen, setIsFaktorPenunjangModalOpen] = useState(false);
    const [isFaktorPenghambatModalOpen, setIsFaktorPenghambatModalOpen] = useState(false);
    const [isKeteranganModalOpen, setIsKeteranganModalOpen] = useState(false);
    const [selectedKeteranganRow, setSelectedKeteranganRow] = useState<TableRow | null>(null);

    const effectiveLevel = getEffectiveUserLevel(user, activatedLevelRole);

    const getHeaderColor = (level: string | undefined) => {
        switch (level) {
            case ROLES.LEVEL_1: return 'bg-red-600 text-white';
            case ROLES.LEVEL_2: return 'bg-blue-600 text-white';
            case ROLES.LEVEL_3: return 'bg-green-600 text-white';
            case ROLES.LEVEL_4: return 'bg-orange-600 text-white';
            default: return 'bg-emerald-500 text-white';
        }
    };

    const getHeaderFillColor = (level: string | undefined): [number, number, number] => {
        switch (level) {
            case ROLES.LEVEL_1: return [220, 38, 38];
            case ROLES.LEVEL_2: return [37, 99, 235];
            case ROLES.LEVEL_3: return [22, 163, 74];
            case ROLES.LEVEL_4: return [234, 88, 12];
            default: return [16, 185, 129];
        }
    };
    const headerColor = getHeaderColor(effectiveLevel);
    const headerFillColor = getHeaderFillColor(effectiveLevel);

    const yearLabel = activatedTahun;
    const monthKey = getMonthKey(activatedBulan);
    const monthLabel = getMonthName(activatedBulan);

    const nip = user?.nip;
    const kodeOpd = activatedDinas || user?.kode_opd;
    const isAdmin = user?.roles?.includes(ROLES.SUPER_ADMIN) || user?.roles?.includes(ROLES.ADMIN_OPD);

    let apiUrl = null;
    if (yearLabel && monthKey && kodeOpd) {
        const effectiveNip = isAdmin ? activatedNamaPegawai : nip;
        if (effectiveNip) {
            const safeNip = effectiveNip.replace(/-$/, "");
            const levelPegawai = (activatedLevelRole || effectiveLevel || "").toLowerCase();
            if (levelPegawai) {
                apiUrl = `/api/v1/realisasi/rekin/nip/${encodeURIComponent(safeNip)}/kodeOpd/${encodeURIComponent(kodeOpd)}/tahun/${encodeURIComponent(yearLabel)}/levelPegawai/${encodeURIComponent(levelPegawai)}/penetapan?bulan=${encodeURIComponent(monthKey)}`;
            }
        }
    }

    const { data, loading, error, refetch } = useFetchData<any>({
        url: apiUrl,
    });

    useEffect(() => {
        if (!yearLabel) {
            setRows([]);
            setIsModalOpen(false);
            setSelectedRow(null);
            return;
        }

        if (!data || !user) {
            setRows([]);
            return;
        }

        if (Array.isArray(data)) {
            setRows(
                data.map((item: any, index: number) => {
                    const targets: RekinTarget[] = [{
                        targetRealisasiId: item.id ?? null,
                        rekinId: item.kodePkRekin,
                        rekin: item.kodePkRekin ?? "-",
                        nip: item.nip,
                        indikatorId: item.kodeIndikatorPkRekin ?? "",
                        indikator: item.kodeIndikatorPkRekin ?? "-",
                        targetId: item.kodeTargetPkRekin,
                        target: "-",
                        realisasi: item.realisasi ?? 0,
                        satuan: "-",
                        tahun: String(item.tahun ?? yearLabel),
                        bulan: monthLabel ?? undefined,
                        jenisRealisasi: (item.jenisRealisasi as JenisRealisasiValue) ?? null,
                        capaian: "-",
                        keteranganCapaian: "-",
                        faktorPenunjang: item.faktorPenunjang ?? "-",
                        faktorPenghambat: item.faktorPenghambat ?? "-",
                        buktiPendukung: item.buktiPendukung ?? null,
                         keteranganBuktiPendukung: item.keteranganBuktiPendukung ?? null,
                         keterangan: getKeterangan(item),
                        idSasaran: item.kodeSasaranOpd ?? null,
                        sasaran: null,
                        kodeOpd: item.kodeOpd ?? user.kode_opd,
                    }];

                    return {
                        id: item.id || index,
                        rekin: item.kodePkRekin ?? "-",
                        nama_pegawai: "-",
                        nip: item.nip ?? "-",
                        indikator: item.kodeIndikatorPkRekin ?? "-",
                        targets,
                    };
                })
            );
            return;
        }

        setRows(
            (data.rekins ?? []).flatMap((rekinItem: any) => {
                const backendNamaPegawai = data.nama?.trim();
                const fallbackNamaPegawai = [user.firstName, user.lastName].filter(Boolean).join(" ").trim() || user.username;
                const namaPegawai = backendNamaPegawai || fallbackNamaPegawai;
                const nipPegawai = data.pegawai_id || user.nip || "-";

                if (!rekinItem.indikator_pk || rekinItem.indikator_pk.length === 0) {
                    return [{
                        id: rekinItem.id ?? 0,
                        rekin: rekinItem.rekin ?? "-",
                        nama_pegawai: namaPegawai,
                        nip: nipPegawai,
                        indikator: "Data indikator tidak ada / belum di isi",
                        targets: [],
                        indikatorNull: true,
                    }];
                }

                return rekinItem.indikator_pk.map((indikator: any) => {
                    const targets: RekinTarget[] = indikator.target_pk.map((t: any) => ({
                        targetRealisasiId: t.id ?? null,
                        rekinId: rekinItem.kode_pk,
                        rekin: rekinItem.rekin ?? "-",
                        nip: nipPegawai,
                        indikatorId: indikator.kode_indikator_pk ?? "",
                        indikator: indikator.nama_indikator_pk ?? "-",
                        targetId: t.kode_target_pk,
                        target: String(t.target ?? "-"),
                        realisasi: t.realisasi ?? 0,
                        satuan: t.satuan ?? "-",
                        tahun: String(t.tahun ?? data.tahun_aktif ?? yearLabel),
                        bulan: monthLabel ?? undefined,
                        jenisRealisasi: (t.jenis_realisasi as JenisRealisasiValue) ?? null,
                        capaian: t.capaian != null ? String(t.capaian) : "-",
                        keteranganCapaian: t.keterangan_capaian ?? "-",
                        faktorPenunjang: t.faktor_penunjang ?? "-",
                        faktorPenghambat: t.faktor_penghambat ?? "-",
                        buktiPendukung: t.bukti_pendukung ?? null,
                         keteranganBuktiPendukung: t.keterangan_bukti_pendukung ?? null,
                         keterangan: getKeterangan(t),
                        idSasaran: rekinItem.kode_sasaran_opd ?? null,
                        sasaran: null,
                        kodeOpd: data.kode_opd ?? user.kode_opd,
                    }));

                    return {
                        id: indikator.id,
                        rekin: rekinItem.rekin ?? "-",
                        nama_pegawai: namaPegawai,
                        nip: nipPegawai,
                        indikator: indikator.nama_indikator_pk ?? "-",
                        targets,
                    };
                });
            }),
        );
    }, [data, user, yearLabel, monthLabel]);

    const handleOpenModal = (row: TableRow) => {
        if (!canEditRealisasi) return;
        setSelectedRow(row);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedRow(null);
    };

    const handleOpenFaktorPenunjang = (row: TableRow) => {
        if (!canEditRealisasi) return;
        setSelectedFaktorRow(row);
        setIsFaktorPenunjangModalOpen(true);
    };

    const handleCloseFaktorPenunjang = () => {
        setIsFaktorPenunjangModalOpen(false);
        setSelectedFaktorRow(null);
    };

    const handleOpenFaktorPenghambat = (row: TableRow) => {
        if (!canEditRealisasi) return;
        setSelectedFaktorRow(row);
        setIsFaktorPenghambatModalOpen(true);
    };

    const handleCloseFaktorPenghambat = () => {
        setIsFaktorPenghambatModalOpen(false);
        setSelectedFaktorRow(null);
    };

    const handleOpenKeterangan = (row: TableRow) => {
        if (!canEditRealisasi) return;
        setSelectedKeteranganRow(row);
        setIsKeteranganModalOpen(true);
    };

    const handleCloseKeterangan = () => {
        setIsKeteranganModalOpen(false);
        setSelectedKeteranganRow(null);
    };

    const handleKeteranganSuccess = (value: string) => {
        const selectedRowId = selectedKeteranganRow?.id;
        const selectedTargetId = selectedKeteranganRow?.targets[0]?.targetId;
        setRows((current) =>
            current.map((row) =>
                row.id === selectedRowId
                    ? {
                        ...row,
                        targets: row.targets.map((t) => ({
                            ...t,
                            ...(selectedTargetId == null || t.targetId === selectedTargetId
                                ? { keterangan: value }
                                : {}),
                        })),
                    }
                    : row,
            ),
        );
        handleCloseKeterangan();
    };

    const handleFaktorPenunjangSuccess = (value: string) => {
        const rowId = selectedFaktorRow?.id;
        setRows((current) =>
            current.map((row) =>
                row.id === rowId
                    ? {
                        ...row,
                        targets: row.targets.map((t) => ({
                            ...t,
                            faktorPenunjang: value,
                        })),
                    }
                    : row,
            ),
        );
        handleCloseFaktorPenunjang();
    };

    const handleFaktorPenghambatSuccess = (value: string) => {
        const rowId = selectedFaktorRow?.id;
        setRows((current) =>
            current.map((row) =>
                row.id === rowId
                    ? {
                        ...row,
                        targets: row.targets.map((t) => ({
                            ...t,
                            faktorPenghambat: value,
                        })),
                    }
                    : row,
            ),
        );
        handleCloseFaktorPenghambat();
    };

    const handleRealisasiSuccess = (updatedTargets: RekinTarget[]) => {
        const rowId = selectedRow?.id;
        setRows((current) =>
            current.map((row) =>
                row.id === rowId
                    ? {
                        ...row,
                        targets: updatedTargets,
                    }
                    : row,
                ),
            );
        handleCloseModal();
        refetch();
    };

    const modalValues = useMemo(
        () => selectedRow?.targets ?? [],
        [selectedRow],
    );

    const createPdfDocument = () => {
        const doc = new jsPDF({
            orientation: "landscape",
            unit: "pt",
            format: "a3",
        });

        const periodLabel = `${yearLabel} - ${monthLabel}`;
        const opdTitle = namaDinas ? ` - ${namaDinas}` : "";

        doc.setFontSize(14);
        doc.text(`Rekin Individu${opdTitle}`, 40, 40);
        doc.setFontSize(10);
        doc.text(`Periode: ${periodLabel}`, 40, 58);

        const tableHead = [[
            "No",
            "Rencana Kinerja",
            "Nama Pemilik",
            "Indikator",
            "Target (%)",
            "Realisasi (%)",
            "Capaian (%)",
            "Keterangan Capaian",
            "Faktor Penunjang",
            "Faktor Penghambat",
            "Keterangan",
        ]];

        const tableBody: any[] = [];

        rows.forEach((item, index) => {
            const targets = item.targets.length ? item.targets : [null];

            targets.forEach((target, targetIndex) => {
                const detailRow = [
                    target?.target || "-",
                    target?.realisasi ?? "-",
                    formatPercentageText(target?.capaian || "-"),
                    formatPercentageText(target?.keteranganCapaian || "-"),
                    target?.faktorPenunjang || "-",
                    target?.faktorPenghambat || "-",
                    target?.keterangan || "-",
                ];

                if (targetIndex === 0) {
                    tableBody.push([
                        { content: index + 1, rowSpan: targets.length },
                        { content: item.rekin || "-", rowSpan: targets.length },
                        { content: `${item.nama_pegawai || "-"} (${item.nip || "-"})`, rowSpan: targets.length },
                        { content: item.indikator || "-", rowSpan: targets.length },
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
                cellPadding: 4,
                lineColor: [16, 185, 129],
                lineWidth: 0.5,
                textColor: [31, 41, 55],
                valign: "top",
            },
            headStyles: {
                fillColor: headerFillColor,
                textColor: [255, 255, 255],
                fontStyle: "bold",
                lineColor: [255, 255, 255],
                lineWidth: 0.5,
            },
            tableWidth: "auto",
            margin: { top: 72, right: 40, bottom: 40, left: 40 },
            theme: "grid",
        });

        const safeMonthLabel = String(monthLabel || "bulan").replace(/\s+/g, "-").toLowerCase();
        const safeYearLabel = String(yearLabel || "tahun").replace(/\s+/g, "-").toLowerCase();
        const fileName = `rekin-individu-${safeYearLabel}-${safeMonthLabel}.pdf`;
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

    const infoMessage = !user || (!user?.nip && !canBypassNip)
        ? "Silakan login terlebih dahulu untuk melihat data rekin individu."
        : !activatedDinas
            ? "Pilih dan aktifkan OPD, tahun, dan bulan agar data rekin individu muncul."
            : !yearLabel || !monthLabel
                ? "Pilih dan aktifkan tahun dan bulan agar data rekin individu muncul."
                : (canBypassNip && (!activatedLevelRole || !activatedNamaPegawai))
                    ? "Pilih dan aktifkan Level Role dan Nama Pegawai agar data rekin individu muncul."
                    : undefined;

    if (infoMessage) {
        return (
            <div className="p-5 bg-red-100 border-red-400 rounded text-red-700 my-5">
                {infoMessage}
            </div>
        );
    }

    if (loading) {
        return (
            <>
                <div className="rounded border border-emerald-200 px-4 py-6 text-center">
                    <LoadingBeat loading={true} />
                    <p className="text-sm text-gray-600 mt-2">
                        Memuat data rekin individu...
                    </p>
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <div className="rounded border border-red-300 px-4 py-6 text-center text-sm text-red-700">
                    Gagal memuat data rekin individu: {error}
                </div>
            </>
        );
    }

    if (!rows.length) {
        return (
            <>
                <div className="rounded border border-red-200 px-4 py-6 text-center text-sm text-gray-600">
                    Data rekin individu belum dikunci.
                </div>
            </>
        );
    }

    return (
        <>
            <div className="m-2 min-w-0 w-full rounded-t-xl">
                <div className="flex justify-end mb-2 mr-2 mt-2">
                    <button type="button" onClick={handleOpenPrintPreview} className="rounded-lg border border-emerald-500 px-5 py-2 text-base font-medium text-emerald-700 hover:bg-emerald-50">
                        Cetak
                    </button>
                </div>
                <div className="overflow-auto">
                <table id="print-area-rekin" className="w-full">
                    <thead>
                        <tr className={`text-xm ${headerColor}`}>
                            <td
                                rowSpan={2}
                                className="border-x border-b px-6 py-3 max-w-[100px] text-center"
                            >
                                <div className="flex flex-col items-center"><span>No</span><span>(1)</span></div>
                            </td>
                            <td
                                rowSpan={2}
                                className="border-r border-b px-6 py-3 min-w-[400px] text-center"
                            >
                                <div className="flex flex-col items-center"><span>Rencana Kinerja</span><span>(2)</span></div>
                            </td>
                            <td
                                rowSpan={2}
                                className="border-r border-b px-6 py-3 min-w-[200px]"
                            >
                                <div className="flex flex-col items-center"><span>Nama Pemilik</span><span>(3)</span></div>
                            </td>
                            <td
                                rowSpan={2}
                                className="border-r border-b px-6 py-3 min-w-[300px]"
                            >
                                <div className="flex flex-col items-center"><span>Indikator</span><span>(4)</span></div>
                            </td>
                            <th colSpan={4} className="border-l border-b px-6 py-3 min-w-[100px]">
                                Realisasi - Rekin
                            </th>
                            <th
                                rowSpan={2}
                                className="border-l border-b px-6 py-3 min-w-[250px] text-center"
                            >
                                <div className="flex flex-col items-center"><span>Faktor Penunjang</span><span>(9)</span></div>
                            </th>
                            <th
                                rowSpan={2}
                                className="border-l border-b px-6 py-3 min-w-[250px] text-center"
                            >
                                <div className="flex flex-col items-center"><span>Faktor Penghambat</span><span>(10)</span></div>
                            </th>
                            <th
                                rowSpan={2}
                                className="border-l border-b px-6 py-3 min-w-[250px] text-center"
                            >
                                <div className="flex flex-col items-center"><span>Keterangan</span><span>(11)</span></div>
                            </th>
                        </tr>
                        <tr className={headerColor}>
                            <th className="border-l border-r border-b px-6 py-3 min-w-[80px]"><div className="flex flex-col items-center"><span>Target (%)</span><span>(5)</span></div></th>
                            <th className="border-l border-r border-b px-6 py-3 min-w-[100px]"><div className="flex flex-col items-center"><span>Realisasi (%)</span><span>(6)</span></div></th>
                            <th className="border-l border-r border-b px-6 py-3 min-w-[80px]"><div className="flex flex-col items-center"><span>Capaian (%)</span><span>(7)</span><span>(6/5*100)</span></div></th>
                            <th className="border-l border-r border-b px-6 py-3 min-w-[150px]"><div className="flex flex-col items-center"><span>Keterangan Capaian</span><span>(8)</span></div></th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((item, index) => {
                            const target = item.targets[0];
                            const isRealisasiFilled = target?.realisasi !== null && target?.realisasi !== undefined && Number(target.realisasi) !== 0;
                            return (
                                <tr key={item.id}>
                                    <td className="border-x border-b border-emerald-500 py-4 px-3 text-center">
                                        {index + 1}
                                    </td>
                                    <td className="border-r border-b border-emerald-500 px-6 py-4 text-left">
                                        {item.rekin || "-"}
                                    </td>
                                    <td className="border-r border-b border-emerald-500 px-6 py-4">
                                        <div className="flex flex-col items-center gap-2 ">
                                            <p>{item.nama_pegawai || "-"}</p>
                                            <p>({item.nip || "-"})</p>
                                        </div>
                                    </td>
                                    <td className="border-r border-b border-emerald-500 px-6 py-4 text-left">
                                        <div className="flex gap-2 items-center">
                                            {item.indikatorNull ? (
                                                <p className="text-red-600 text-sm">{item.indikator}</p>
                                            ) : (
                                                <p>{item.indikator || "-"}</p>
                                            )}
                                        </div>
                                    </td>
                                    <td className="border-r border-b border-emerald-500 px-6 py-4">
                                        {target?.target || "-"}
                                    </td>
                                    <td className="border-r border-b border-emerald-500 px-6 py-4 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <span>{target?.realisasi ?? "-"}</span>
                                            {canEditRealisasi && (
                                                <ButtonGreenBorder
                                                    className="w-full"
                                                    onClick={() => handleOpenModal(item)}
                                                    disabled={!!item.indikatorNull}
                                                >
                                                    Realisasi
                                                </ButtonGreenBorder>
                                            )}
                                        </div>
                                    </td>
                                    <td className="border-r border-b border-emerald-500 px-6 py-4">
                                        {formatPercentageText(target?.capaian || "-")}
                                    </td>
                                    <td className="border-r border-b border-emerald-500 px-6 py-4">
                                        <CapaianKeterangan buktiPendukung={target?.buktiPendukung}>{formatPercentageText(target?.keteranganCapaian || "-")}</CapaianKeterangan>
                                    </td>
                                    <td className="border-r border-b border-emerald-500 px-6 py-4">
                                        <div className="flex flex-col items-center gap-2">
                                            <span>{target?.faktorPenunjang || "-"}</span>
                                            {canEditRealisasi && (
                                                <ButtonGreenBorder
                                                    className="w-full max-w-[120px] text-xs py-0.5"
                                                    onClick={isRealisasiFilled && !item.indikatorNull ? () => handleOpenFaktorPenunjang(item) : undefined}
                                                    disabled={!isRealisasiFilled || !!item.indikatorNull}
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
                                                    onClick={isRealisasiFilled && !item.indikatorNull ? () => handleOpenFaktorPenghambat(item) : undefined}
                                                    disabled={!isRealisasiFilled || !!item.indikatorNull}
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
                                                     onClick={!item.indikatorNull ? () => handleOpenKeterangan(item) : undefined}
                                                     disabled={!!item.indikatorNull}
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
            </div>
            {canEditRealisasi && (
                <FormModal
                    isOpen={isModalOpen}
                    onClose={handleCloseModal}
                    title={`Realisasi : ${selectedRow?.rekin ?? ""}`}
                >
                    <FormRealisasiRekinIndividu
                        requestValues={modalValues}
                        onClose={handleCloseModal}
                        onSuccess={handleRealisasiSuccess}
                    />
                </FormModal>
            )}

            {canEditRealisasi && (
                <FormModal
                    isOpen={isKeteranganModalOpen}
                    onClose={handleCloseKeterangan}
                    title={`Keterangan - ${selectedKeteranganRow?.rekin ?? ""}`}
                >
                    <FormKeteranganRekinIndividu
                        kodeOpd={selectedKeteranganRow?.targets[0]?.kodeOpd ?? kodeOpd ?? ""}
                        nip={selectedKeteranganRow?.nip ?? nip ?? ""}
                        tahun={String(yearLabel ?? "")}
                        bulan={monthLabel ?? ""}
                        levelPegawai={activatedLevelRole || effectiveLevel || ""}
                        kodePkRekin={selectedKeteranganRow?.targets[0]?.rekinId ?? ""}
                        kodeIndikatorPKrekin={selectedKeteranganRow?.targets[0]?.indikatorId ?? ""}
                        kodeTargetPKrekin={selectedKeteranganRow?.targets[0]?.targetId ?? ""}
                        currentValue={selectedKeteranganRow?.targets[0]?.keterangan ?? ""}
                        onSuccess={handleKeteranganSuccess}
                    />
                </FormModal>
            )}

            {canEditRealisasi && (
                <FormModal
                    isOpen={isFaktorPenunjangModalOpen}
                    onClose={handleCloseFaktorPenunjang}
                    title={`Faktor Penunjang - ${selectedFaktorRow?.rekin ?? ""}`}
                >
                    <FormFaktorPenunjangRekinIndividu
                        kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? ""}
                        kodeRekin={selectedFaktorRow?.targets[0]?.rekinId ?? ""}
                        kodeIndikator={selectedFaktorRow?.targets[0]?.indikatorId ?? ""}
                        kodeTarget={selectedFaktorRow?.targets[0]?.targetId ?? ""}
                        tahun={String(yearLabel ?? "")}
                        bulan={monthLabel ?? ""}
                        levelPegawai={(activatedLevelRole || effectiveLevel || "").toLowerCase()}
                        nip={selectedFaktorRow?.nip ?? ""}
                        currentValue={selectedFaktorRow?.targets[0]?.faktorPenunjang ?? ""}
                        onClose={handleCloseFaktorPenunjang}
                        onSuccess={handleFaktorPenunjangSuccess}
                    />
                </FormModal>
            )}
            {canEditRealisasi && (
                <FormModal
                    isOpen={isFaktorPenghambatModalOpen}
                    onClose={handleCloseFaktorPenghambat}
                    title={`Faktor Penghambat - ${selectedFaktorRow?.rekin ?? ""}`}
                >
                    <FormFaktorPenghambatRekinIndividu
                        kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? ""}
                        kodeRekin={selectedFaktorRow?.targets[0]?.rekinId ?? ""}
                        kodeIndikator={selectedFaktorRow?.targets[0]?.indikatorId ?? ""}
                        kodeTarget={selectedFaktorRow?.targets[0]?.targetId ?? ""}
                        tahun={String(yearLabel ?? "")}
                        bulan={monthLabel ?? ""}
                        levelPegawai={(activatedLevelRole || effectiveLevel || "").toLowerCase()}
                        nip={selectedFaktorRow?.nip ?? ""}
                        currentValue={selectedFaktorRow?.targets[0]?.faktorPenghambat ?? ""}
                        onClose={handleCloseFaktorPenghambat}
                        onSuccess={handleFaktorPenghambatSuccess}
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
                            <h2 className="text-lg font-semibold uppercase">Preview Cetak Rekin Individu</h2>
                            <p className="text-sm text-gray-600">Periksa tampilan sebelum mengunduh PDF.</p>
                        </div>

                        <div className="h-[70vh] overflow-hidden rounded border border-gray-300">
                            {pdfPreviewUrl ? (
                                <iframe
                                    title="Preview PDF Rekin Individu"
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
        </>
    );
};

export default Table;
