'use client'

import React, { useEffect, useState, useCallback } from "react";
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
import FormRealisasiRenjaTargetIndividuKegiatan from "../_modals/FormRealisasiRenjaTargetIndividuKegiatan";
import FormRealisasiRenjaTargetIndividuSubKegiatan from "../_modals/FormRealisasiRenjaTargetIndividuSubKegiatan";
import FormRealisasiRenjaPaguIndividuSubKegiatan from "../_modals/FormRealisasiRenjaPaguIndividuSubKegiatan";
import FormFaktorPenunjangRenjaIndividuKegiatan from "../_modals/faktor-penunjang/FormFaktorPenunjangRenjaIndividuKegiatan";
import FormFaktorPenghambatRenjaIndividuKegiatan from "../_modals/faktor-penghambat/FormFaktorPenghambatRenjaIndividuKegiatan";
import FormFaktorPenunjangRenjaIndividuSubKegiatan from "../_modals/faktor-penunjang/FormFaktorPenunjangRenjaIndividuSubKegiatan";
import FormFaktorPenghambatRenjaIndividuSubKegiatan from "../_modals/faktor-penghambat/FormFaktorPenghambatRenjaIndividuSubKegiatan";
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
    kodeProgram?: string;
    targets: RenjaTarget[];
}

// Membandingkan kode berjenjang (program/kegiatan/subkegiatan) segmen demi segmen secara numerik.
// Kode yang lebih pendek (induk, mis. kegiatan 1.1) diletakkan sebelum kode turunannya (subkegiatan 1.1.1).
const compareHierarchicalKode = (a: string, b: string): number => {
    const kodeKegiatan = (a || "").split(".");
    const kodeSubKegiatan = (b || "").split(".");
    const maxSegments = Math.max(kodeKegiatan.length, kodeSubKegiatan.length);

    for (let i = 0; i < maxSegments; i++) {
        const kode1 = kodeKegiatan[i];
        const kode2 = kodeSubKegiatan[i];

        if (kode1 === undefined) return -1;
        if (kode2 === undefined) return 1;

        const nomer1 = Number.parseInt(kode1, 10);
        const nomer2 = Number.parseInt(kode2, 10);

        if (!Number.isNaN(nomer1) && !Number.isNaN(nomer2) && nomer1 !== nomer2) {
            return nomer1 - nomer2;
        }

        if (kode1 !== kode2) {
            return kode1.localeCompare(kode2);
        }
    }

    return 0;
};

const KegiatanSubKegiatanTable = () => {
    const [rows, setRows] = useState<RenjaRow[]>([]);
    const [selectedRow, setSelectedRow] = useState<RenjaRow | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
    const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
    const [pdfFileName, setPdfFileName] = useState<string>("renja-individu-kegiatan-subkegiatan.pdf");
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

    const effectiveKodeOpd = activatedDinas || user?.kode_opd || null;
    const effectiveNip = (isOpdScopedView ? activatedNamaPegawai : user?.nip) ?? null;

    let kegiatanApiUrl = null;
    let subKegiatanApiUrl = null;

    if (effectiveKodeOpd && activatedTahun && bulanKey && effectiveNip) {
        const safeNip = effectiveNip.replace(/-$/, "");
        kegiatanApiUrl = `/api/v1/realisasi/renja_individu/kegiatan/kodeOpd/${encodeURIComponent(effectiveKodeOpd)}/nip/${encodeURIComponent(safeNip)}/tahun/${encodeURIComponent(activatedTahun)}/levelPegawai/${encodeURIComponent(levelPegawai)}/penetapan?bulan=${encodeURIComponent(bulanKey)}`;
        subKegiatanApiUrl = `/api/v1/realisasi/renja_individu/subkegiatan/kodeOpd/${encodeURIComponent(effectiveKodeOpd)}/nip/${encodeURIComponent(safeNip)}/tahun/${encodeURIComponent(activatedTahun)}/levelPegawai/${encodeURIComponent(levelPegawai)}/penetapan?bulan=${encodeURIComponent(bulanKey)}`;
    }

    const { data: kegiatanData, loading: kegiatanLoading, error: kegiatanError, refetch: refetchKegiatan } = useFetchData<any>({
        url: kegiatanApiUrl,
    });

    const { data: subKegiatanData, loading: subKegiatanLoading, error: subKegiatanError, refetch: refetchSubKegiatan } = useFetchData<any>({
        url: subKegiatanApiUrl,
    });

    const loading = kegiatanLoading || subKegiatanLoading;
    const error = kegiatanError || subKegiatanError;

    const refetch = useCallback(() => {
        refetchKegiatan();
        refetchSubKegiatan();
    }, [refetchKegiatan, refetchSubKegiatan]);

    // helper method untuk memecah kode program, kegiatan, subkegiatan
    const extractKodeProgram = (kode: string): string => {
        if (!kode) return "";
        // kode kegiatan pecah menjadi 5 bagian
        const parts = kode.split(".");
        if (parts.length >= 5) {
            return parts.slice(0, 5).join(".");
        }
        return kode;
    };

    // Parse data kegiatan ke dalam row(baris)
    const parseKegiatanData = useCallback((data: any): RenjaRow[] => {
        if (!data) return [];

        if (Array.isArray(data)) {
            return data.map((item: any) => ({
                id: `keg_${item.id}`,
                renja: item.kegiatan ?? "-",
                nama_pegawai: item.nip ?? "-",
                nip: item.nip ?? "-",
                kodeRenja: item.kodeKegiatan ?? "-",
                jenisRenja: "KEGIATAN",
                indikator: item.indikator ?? "-",
                kodeProgram: item.kodeProgram ?? extractKodeProgram(item.kodeKegiatan ?? ""),
                targets: [{
                    targetRealisasiId: item.id ?? null,
                    renjaId: item.kodeKegiatan ?? "",
                    renja: item.kegiatan ?? "-",
                    kodeRenja: item.kodeKegiatan ?? "-",
                    jenisRenja: "KEGIATAN",
                    nip: item.nip ?? "-",
                    idIndikator: item.kodeIndikator ?? "",
                    indikator: item.indikator ?? "-",
                    targetId: item.kodeTarget ?? "",
                    target: String(item.target ?? "-"),
                     realisasi: item.realisasi ?? null,
                    satuan: "%",
                    tahun: item.tahun ?? activatedTahun ?? "",
                    bulan: item.bulan ?? bulanName ?? undefined,
                    jenisRealisasi: (item.jenisRealisasi as JenisRealisasiValue) ?? null,
                     capaian: String(item.capaian ?? "-"),
                     keteranganCapaian: item.keteranganCapaian ?? "-",
                     keterangan: item.keterangan ?? null,
                    pagu: item.pagu ?? null,
                    realisasiPagu: item.realisasi ?? null,
                    satuanPagu: "Rupiah",
                    capaianPagu: String(item.capaian ?? "-"),
                    keteranganCapaianPagu: item.keteranganCapaian ?? "-",
                    faktorPenunjang: item.faktorPenunjang ?? null,
                    faktorPenghambat: item.faktorPenghambat ?? null,
                    kodeOpd: item.kodeOpd ?? effectiveKodeOpd ?? "",
                    kodePagu: item.kodePagu ?? "",
                    targetRealisasi: item.target ?? 0,
                }],
            }));
        }

        return (data.renjas ?? []).flatMap((renjaItem: any) => {
                const backendNamaPegawai = renjaItem.nama_pegawai?.trim() || data.nama?.trim();
                const fallbackNamaPegawai = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.username || "-";
                const namaPegawai = backendNamaPegawai || fallbackNamaPegawai;
                const nipPegawai = renjaItem.pegawai_id || data.pegawai_id || user?.nip || "-";

                const indikatorKegiatans = renjaItem.indikator_kegiatans ?? [];

                if (indikatorKegiatans.length === 0) {
                    return [{
                        id: renjaItem.kode_pk ? `keg_${renjaItem.kode_pk}_empty` : `keg_empty_${renjaItem.kode_kegiatan || Math.random()}`,
                        renja: renjaItem.nama_kegiatan ?? "-",
                        nama_pegawai: namaPegawai,
                        nip: nipPegawai,
                        kodeRenja: renjaItem.kode_kegiatan ?? "-",
                        jenisRenja: "KEGIATAN",
                        indikator: "-",
                        indikatorNull: true,
                        kodePk: renjaItem.kode_pk || undefined,
                        kodeProgram: renjaItem.kode_program ?? extractKodeProgram(renjaItem.kode_kegiatan ?? ""),
                        targets: [{
                            targetRealisasiId: null,
                            renjaId: renjaItem.kode_kegiatan ?? "",
                            renja: renjaItem.nama_kegiatan ?? "-",
                            kodeRenja: renjaItem.kode_kegiatan ?? "-",
                            jenisRenja: "KEGIATAN",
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
                            pagu: renjaItem.pagu_kegiatan ?? null,
                            realisasiPagu: null,
                            satuanPagu: "Rupiah",
                            capaianPagu: "-",
                            keteranganCapaianPagu: "-",
                            faktorPenunjang: null,
                            faktorPenghambat: null,
                            kodeOpd: data.kode_opd ?? effectiveKodeOpd ?? "",
                            kodePagu: renjaItem.kode_pagu_kegiatan ?? "",
                            targetRealisasi: 0,
                            buktiPendukung: null,
                            keteranganBuktiPendukung: null,
                            kodePk: renjaItem.kode_pk || undefined,
                        }],
                    }];
                }

                return indikatorKegiatans.map((indikator: any, indIndex: number) => {
                    let targets: RenjaTarget[] = (indikator.targets ?? []).map((t: any) => ({
                    targetRealisasiId: t.id ?? null,
                    renjaId: renjaItem.kode_kegiatan ?? "",
                    renja: renjaItem.nama_kegiatan ?? "-",
                    kodeRenja: renjaItem.kode_kegiatan ?? "-",
                    jenisRenja: "KEGIATAN",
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
                    pagu: renjaItem.pagu_kegiatan ?? null,
                    realisasiPagu: t.realisasi_pagu ?? null,
                    satuanPagu: "Rupiah",
                    capaianPagu: t.capaian_pagu != null ? String(t.capaian_pagu) : "-",
                    keteranganCapaianPagu: t.keterangan_capaian_pagu ?? "-",
                    faktorPenunjang: t.faktor_penunjang ?? null,
                    faktorPenghambat: t.faktor_penghambat ?? null,
                    kodeOpd: data.kode_opd ?? effectiveKodeOpd ?? "",
                    kodePagu: renjaItem.kode_pagu_kegiatan ?? "",
                    targetRealisasi: t.target ?? 0,
                    buktiPendukung: t.bukti_pendukung ?? null,
                    keteranganBuktiPendukung: t.keterangan_bukti_pendukung ?? null,
                    kodePk: renjaItem.kode_pk || undefined,
                }));

                if (targets.length === 0) {
                    targets = [{
                        targetRealisasiId: null,
                        renjaId: renjaItem.kode_kegiatan ?? "",
                        renja: renjaItem.nama_kegiatan ?? "-",
                        kodeRenja: renjaItem.kode_kegiatan ?? "-",
                        jenisRenja: "KEGIATAN",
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
                        pagu: renjaItem.pagu_kegiatan ?? null,
                        realisasiPagu: null,
                        satuanPagu: "Rupiah",
                        capaianPagu: "-",
                        keteranganCapaianPagu: "-",
                        faktorPenunjang: null,
                        faktorPenghambat: null,
                        kodeOpd: data.kode_opd ?? effectiveKodeOpd ?? "",
                        kodePagu: renjaItem.kode_pagu_kegiatan ?? "",
                        targetRealisasi: 0,
                        buktiPendukung: null,
                        keteranganBuktiPendukung: null,
                        kodePk: renjaItem.kode_pk || undefined,
                    }];
                }

                return {
                    id: renjaItem.kode_pk ? `keg_${renjaItem.kode_pk}_${indikator.id || indIndex}` : `keg_${indikator.id || indIndex}`,
                    renja: renjaItem.nama_kegiatan ?? "-",
                    nama_pegawai: namaPegawai,
                    nip: nipPegawai,
                    kodeRenja: renjaItem.kode_kegiatan ?? "-",
                    jenisRenja: "KEGIATAN",
                    indikator: indikator.indikator ?? "-",
                    kodePk: renjaItem.kode_pk || undefined,
                    kodeProgram: renjaItem.kode_program ?? extractKodeProgram(renjaItem.kode_kegiatan ?? ""),
                    targets,
                };
                });
            });
    }, [user, activatedTahun, bulanName, effectiveKodeOpd]);

    // Parse subkegiatan data into rows
    const parseSubKegiatanData = useCallback((data: any): RenjaRow[] => {
        if (!data) return [];

        if (Array.isArray(data)) {
            return data.map((item: any) => ({
                id: `sub_${item.id}`,
                renja: item.subKegiatan ?? "-",
                nama_pegawai: item.nip ?? "-",
                nip: item.nip ?? "-",
                kodeRenja: item.kodeSubKegiatan ?? "-",
                jenisRenja: "SUB_KEGIATAN",
                indikator: item.indikator ?? "-",
                kodeProgram: item.kodeProgram ?? extractKodeProgram(item.kodeSubKegiatan ?? ""),
                targets: [{
                    targetRealisasiId: item.id ?? null,
                    renjaId: item.kodeSubKegiatan ?? "",
                    renja: item.subKegiatan ?? "-",
                    kodeRenja: item.kodeSubKegiatan ?? "-",
                    jenisRenja: "SUB_KEGIATAN",
                    nip: item.nip ?? "-",
                    idIndikator: item.kodeIndikator ?? "",
                    indikator: item.indikator ?? "-",
                    targetId: item.kodeTarget ?? "",
                    target: String(item.targetRealisasi ?? "-"),
                    realisasi: item.realisasiTarget,
                    satuan: "%",
                    tahun: item.tahun ?? activatedTahun ?? "",
                    bulan: item.bulan ?? bulanName ?? undefined,
                    jenisRealisasi: item.jenisRealisasi as JenisRealisasiValue,
                    capaian: String(item.capaian ?? "-"),
                    keteranganCapaian: item.keteranganCapaian ?? "-",
                    keterangan: item.keterangan ?? null,
                    pagu: item.pagu ?? null,
                    realisasiPagu: item.realisasiPagu ?? null,
                    satuanPagu: "Rupiah",
                    capaianPagu: String(item.capaianPagu ?? "-"),
                    keteranganCapaianPagu: item.keteranganCapaianPagu ?? "-",
                    faktorPenunjang: item.faktorPenunjang ?? null,
                    faktorPenghambat: item.faktorPenghambat ?? null,
                    kodeOpd: item.kodeOpd ?? effectiveKodeOpd ?? "",
                    kodePagu: item.kodePagu ?? "",
                    targetRealisasi: item.targetRealisasi ?? 0,
                }],
            }));
        }

        return (data.renjas ?? []).flatMap((renjaItem: any) => {
                const backendNamaPegawai = renjaItem.nama_pegawai?.trim() || data.nama?.trim();
                const fallbackNamaPegawai = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || user?.username || "-";
                const namaPegawai = backendNamaPegawai || fallbackNamaPegawai;
                const nipPegawai = renjaItem.pegawai_id || data.pegawai_id || user?.nip || "-";

                const indikatorSubKegiatans = renjaItem.indikator_subkegiatans ?? [];

                if (indikatorSubKegiatans.length === 0) {
                    return [{
                        id: renjaItem.kode_pk ? `sub_${renjaItem.kode_pk}_empty` : `sub_empty_${renjaItem.kode_subkegiatan || Math.random()}`,
                        renja: renjaItem.nama_subkegiatan ?? "-",
                        nama_pegawai: namaPegawai,
                        nip: nipPegawai,
                        kodeRenja: renjaItem.kode_subkegiatan ?? "-",
                        jenisRenja: "SUB_KEGIATAN",
                        indikator: "-",
                        indikatorNull: true,
                        kodePk: renjaItem.kode_pk || undefined,
                        kodeProgram: renjaItem.kode_program ?? extractKodeProgram(renjaItem.kode_subkegiatan ?? ""),
                        targets: [{
                            targetRealisasiId: null,
                            renjaId: renjaItem.kode_subkegiatan ?? "",
                            renja: renjaItem.nama_subkegiatan ?? "-",
                            kodeRenja: renjaItem.kode_subkegiatan ?? "-",
                            jenisRenja: "SUB_KEGIATAN",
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
                            pagu: renjaItem.pagu_subkegiatan ?? null,
                            realisasiPagu: null,
                            satuanPagu: "Rupiah",
                            capaianPagu: "-",
                            keteranganCapaianPagu: "-",
                            faktorPenunjang: null,
                            faktorPenghambat: null,
                            kodeOpd: data.kode_opd ?? effectiveKodeOpd ?? "",
                            kodePagu: renjaItem.kode_pagu_subkegiatan ?? "",
                            targetRealisasi: 0,
                            buktiPendukung: null,
                            keteranganBuktiPendukung: null,
                            kodePk: renjaItem.kode_pk || undefined,
                        }],
                    }];
                }

                return indikatorSubKegiatans.map((indikator: any, indIndex: number) => {
                    let targets: RenjaTarget[] = (indikator.targets ?? []).map((t: any) => ({
                    targetRealisasiId: t.id ?? null,
                    renjaId: renjaItem.kode_subkegiatan ?? "",
                    renja: renjaItem.nama_subkegiatan ?? "-",
                    kodeRenja: renjaItem.kode_subkegiatan ?? "-",
                    jenisRenja: "SUB_KEGIATAN",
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
                    pagu: renjaItem.pagu_subkegiatan ?? null,
                    realisasiPagu: t.realisasi_pagu ?? null,
                    satuanPagu: "Rupiah",
                    capaianPagu: t.capaian_pagu != null ? String(t.capaian_pagu) : "-",
                    keteranganCapaianPagu: t.keterangan_capaian_pagu ?? "-",
                    faktorPenunjang: t.faktor_penunjang ?? null,
                    faktorPenghambat: t.faktor_penghambat ?? null,
                    kodeOpd: data.kode_opd ?? effectiveKodeOpd ?? "",
                    kodePagu: renjaItem.kode_pagu_subkegiatan ?? "",
                    targetRealisasi: t.target ?? 0,
                    buktiPendukung: t.bukti_pendukung ?? null,
                    keteranganBuktiPendukung: t.keterangan_bukti_pendukung ?? null,
                    kodePk: renjaItem.kode_pk || undefined,
                }));

                if (targets.length === 0) {
                    targets = [{
                        targetRealisasiId: null,
                        renjaId: renjaItem.kode_subkegiatan ?? "",
                        renja: renjaItem.nama_subkegiatan ?? "-",
                        kodeRenja: renjaItem.kode_subkegiatan ?? "-",
                        jenisRenja: "SUB_KEGIATAN",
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
                        pagu: renjaItem.pagu_subkegiatan ?? null,
                        realisasiPagu: null,
                        satuanPagu: "Rupiah",
                        capaianPagu: "-",
                        keteranganCapaianPagu: "-",
                        faktorPenunjang: null,
                        faktorPenghambat: null,
                        kodeOpd: data.kode_opd ?? effectiveKodeOpd ?? "",
                        kodePagu: renjaItem.kode_pagu_subkegiatan ?? "",
                        targetRealisasi: 0,
                        buktiPendukung: null,
                        keteranganBuktiPendukung: null,
                        kodePk: renjaItem.kode_pk || undefined,
                    }];
                }

                return {
                    id: renjaItem.kode_pk ? `sub_${renjaItem.kode_pk}_${indikator.id || indIndex}` : `sub_${indikator.id || indIndex}`,
                    renja: renjaItem.nama_subkegiatan ?? "-",
                    nama_pegawai: namaPegawai,
                    nip: nipPegawai,
                    kodeRenja: renjaItem.kode_subkegiatan ?? "-",
                    jenisRenja: "SUB_KEGIATAN",
                    indikator: indikator.indikator ?? "-",
                    kodePk: renjaItem.kode_pk || undefined,
                    kodeProgram: renjaItem.kode_program ?? extractKodeProgram(renjaItem.kode_subkegiatan ?? ""),
                    targets,
                };
                });
            });
    }, [user, activatedTahun, bulanName, effectiveKodeOpd]);

    // Merge and sort rows
    useEffect(() => {
        if (!activatedTahun || !bulanKey) {
            setRows([]);
            return;
        }

        const kegiatanRows = parseKegiatanData(kegiatanData);
        const subKegiatanRows = parseSubKegiatanData(subKegiatanData);

        const mergedRows = [...kegiatanRows, ...subKegiatanRows];

        // urutkan berdasarkan kodeProgram lalu kode berjenjang kegiatan/subkegiatan,
        // sehingga pada nomor yang sama tampil: kegiatan (1.1) -> subkegiatannya (1.1.1) -> kegiatan berikutnya (1.2) -> dst
        mergedRows.sort((a, b) => {
            const programA = a.kodeProgram || "";
            const programB = b.kodeProgram || "";

            if (programA !== programB) {
                return compareHierarchicalKode(programA, programB);
            }

            // pada nomor yang sama, urutkan kode secara berjenjang agar subkegiatan tepat di bawah kegiatan induknya
            const kodeCompare = compareHierarchicalKode(a.kodeRenja || "", b.kodeRenja || "");
            if (kodeCompare !== 0) {
                return kodeCompare;
            }

            // jika kode sama, kegiatan ditampilkan sebelum subkegiatan
            if (a.jenisRenja !== b.jenisRenja) {
                return a.jenisRenja === "KEGIATAN" ? -1 : 1;
            }

            return 0;
        });

        setRows(mergedRows);
    }, [kegiatanData, subKegiatanData, activatedTahun, bulanKey, parseKegiatanData, parseSubKegiatanData]);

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
        if (!nipToSync || !effectiveKodeOpd || !activatedTahun || !bulanKey) return;

        setIsSyncing(true);
        try {
            const sessionId = getSessionId();
            const response = await fetch(`/api/v1/realisasi/renja_individu/nip/${encodeURIComponent(nipToSync)}/kodeOpd/${encodeURIComponent(effectiveKodeOpd)}/tahun/${encodeURIComponent(activatedTahun)}/levelPegawai/${encodeURIComponent(levelPegawai)}/sync/penetapan?bulan=${encodeURIComponent(bulanKey)}`, {
                method: "POST",
                headers: {
                    "X-Session-Id": sessionId ?? "",
                },
            });
            if (!response.ok) {
                console.error("Failed to sync data");
            }
            refetch();
        } catch (error) {
            console.error("Error during sync:", error);
        } finally {
            setIsSyncing(false);
        }
    };

    const renderSyncButton = () => {
        const nipToSync = effectiveNip?.replace(/-$/, "");
        const canSync = nipToSync && effectiveKodeOpd && activatedTahun && bulanKey;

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
        doc.text(`Renja Individu (Kegiatan & Sub Kegiatan)${opdTitle}`, 40, 40);
        doc.setFontSize(10);
        doc.text(`Periode: ${periodLabel}`, 40, 58);

        const tableHead: any[] = [
            [
                { content: "No", rowSpan: 2 },
                { content: "Nama/NIP", rowSpan: 2 },
                { content: "Kegiatan / Sub Kegiatan", rowSpan: 2 },
                { content: "Indikator", rowSpan: 2 },
                { content: "Realisasi - Renja", colSpan: 4 },
                { content: "Realisasi - Renja Pagu", colSpan: 4 },
                { content: "Faktor Penunjang", rowSpan: 2 },
                { content: "Faktor Penghambat", rowSpan: 2 },
            ],
            [
                "Target (%)",
                "Realisasi (%)",
                "Capaian (%)",
                "Keterangan",
                "Pagu (Rp.)",
                "Realisasi Pagu (Rp.)",
                "Capaian Pagu (%)",
                "Keterangan Capaian Pagu",
            ],
        ];

        const tableBody: any[] = [];

        // kalkulasi nilai group baris per kegiatan dan subkegiatan
        const groupSizes: number[] = [];
        rows.forEach((row, index) => {
            const isFirstInProgram = index === 0 || (rows[index - 1]?.kodeProgram || "") !== (row.kodeProgram || "");
            const targets = row.targets.length ? row.targets : [null];
            if (isFirstInProgram) {
                // Hitung total baris row pada kegiatan dan subkegiatan group
                let total = 0;
                for (let i = index; i < rows.length; i++) {
                    if (i > index && (rows[i]?.kodeProgram || "") !== (row.kodeProgram || "")) break;
                    const t = rows[i].targets.length ? rows[i].targets : [null];
                    total += t.length;
                }
                groupSizes.push(total);
            }
        });
        let groupIndex = -1;

        rows.forEach((row, index) => {
            const targets = row.targets.length ? row.targets : [null];
            const isFirstInProgram = index === 0 || (rows[index - 1]?.kodeProgram || "") !== (row.kodeProgram || "");
            if (isFirstInProgram) groupIndex += 1;
            const programNumber = groupIndex + 1;
            const groupRowSpan = groupSizes[groupIndex] ?? 1;

            targets.forEach((target, targetIndex) => {
                const detailRow = [
                    target?.target || "-",
                    target?.realisasi ?? "-",
                    formatPercentageText(target?.capaian || "-").replace(/%$/, ""),
                    formatPercentageText(target?.keteranganCapaian || "-"),
                    target?.pagu != null ? formatRupiah(target.pagu) : "-",
                    target?.realisasiPagu != null ? formatRupiah(target.realisasiPagu) : "-",
                    formatPercentageText(target?.capaianPagu || "-"),
                    formatPercentageText(target?.keteranganCapaianPagu || "-"),
                    target?.faktorPenunjang || "-",
                    target?.faktorPenghambat || "-",
                ];

                const jenisLabel = row.jenisRenja === "KEGIATAN" ? "KEGIATAN" : "SUB KEGIATAN";

                if (targetIndex === 0) {
                    tableBody.push([
                        { content: isFirstInProgram ? programNumber : "", rowSpan: isFirstInProgram ? groupRowSpan : targets.length },
                        { content: `${row.nama_pegawai || user?.firstName || "-"} \n (${row.nip || "-"})`, rowSpan: targets.length },
                        { content: `[${jenisLabel}] ${row.renja || "-"} \n (${row.kodeRenja || "-"})${row.kodePk ? ` \n [PK: ${row.kodePk}]` : ""}`, rowSpan: targets.length },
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
                fontSize: 7,
                cellPadding: 2,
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
                1: { cellWidth: 90 },
                2: { cellWidth: 130 },
                3: { cellWidth: 110 },
                4: { cellWidth: 42, halign: "center" },
                5: { cellWidth: 46, halign: "center" },
                6: { cellWidth: 42, halign: "center" },
                7: { cellWidth: 46, halign: "center" },
                8: { cellWidth: 52, halign: "center" },
                9: { cellWidth: 48, halign: "center" },
                10: { cellWidth: 42, halign: "center" },
                11: { cellWidth: 46, halign: "center" },
                12: { cellWidth: 140 },
                13: { cellWidth: 140 },
            },
            tableWidth: "wrap",
            margin: { top: 72, right: 40, bottom: 40, left: 40 },
            theme: "grid",
        });

        const safeMonthLabel = String(bulanName || "bulan").replace(/\s+/g, "-").toLowerCase();
        const safeYearLabel = String(activatedTahun || "tahun").replace(/\s+/g, "-").toLowerCase();
        const fileName = `renja-individu-kegiatan-subkegiatan-${safeYearLabel}-${safeMonthLabel}.pdf`;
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
                    <h3 className="font-semibold text-gray-800">Renja Individu (Kegiatan & Sub Kegiatan)</h3>
                </div>
                {renderSyncButton()}
                {loading ? (
                    <div className="rounded border border-emerald-200 px-4 py-6 text-center">
                        <LoadingBeat loading={true} />
                        <p className="text-sm text-gray-600 mt-2">
                            Memuat data renja kegiatan & sub kegiatan individu...
                        </p>
                    </div>
                ) : error ? (
                    <div className="rounded border border-red-300 px-4 py-6 text-center text-sm text-red-700">
                        Gagal memuat data renja: {error}
                    </div>
                ) : rows.length ? (
                    <div className="overflow-auto">
                        <table id="print-area-renja-kegiatan-subkegiatan" className="w-full">
                            <thead>
                                <tr className={`text-xm ${headerColor}`}>
                                    <td rowSpan={2} className="border-r border-b px-6 py-3 max-w-[100px] text-center"><div className="flex flex-col items-center"><span>No</span><span>(1)</span></div></td>
                                    <td rowSpan={2} className="border-r border-b px-6 py-3 min-w-[200px]"><div className="flex flex-col items-center"><span>Nama/NIP</span><span>(2)</span></div></td>
                                    <td rowSpan={2} className="border-r border-b px-6 py-3 min-w-[300px]"><div className="flex flex-col items-center"><span>Kegiatan / Sub Kegiatan</span><span>(3)</span></div></td>
                                    <td rowSpan={2} className="border-r border-b px-6 py-3 min-w-[300px]"><div className="flex flex-col items-center"><span>Indikator</span><span>(4)</span></div></td>
                                    <th colSpan={4} className="border-l border-b px-6 py-3 min-w-[100px]">Realisasi - Renja</th>
                                    <th colSpan={4} className="border-l border-b px-6 py-3 min-w-[100px]">Realisasi - Renja Pagu</th>
                                     <th rowSpan={2} className="border-l border-b px-6 py-3 min-w-[250px] text-center"><div className="flex flex-col items-center"><span>Faktor Penunjang</span><span>(13)</span></div></th>
                                     <th rowSpan={2} className="border-l border-b px-6 py-3 min-w-[250px] text-center"><div className="flex flex-col items-center"><span>Faktor Penghambat</span><span>(14)</span></div></th>
                                     <th rowSpan={2} className="border-l border-b px-6 py-3 min-w-[180px] text-center"><div className="flex flex-col items-center"><span>Keterangan</span><span>(15)</span></div></th>
                                </tr>
                                <tr className={headerColor}>
                                    <th className="border-l border-b px-6 py-3 min-w-[70px]"><div className="flex flex-col items-center"><span>Target (%)</span><span>(5)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[80px]"><div className="flex flex-col items-center"><span>Realisasi (%)</span><span>(6)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[70px]"><div className="flex flex-col items-center"><span>Capaian (%)</span><span>(7)</span><span>(6/5*100)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[120px]"><div className="flex flex-col items-center"><span>Keterangan</span><span>(8)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[80px]"><div className="flex flex-col items-center"><span>Pagu (Rp.)</span><span>(9)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[80px]"><div className="flex flex-col items-center"><span>Realisasi Pagu (Rp.)</span><span>(10)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[70px]"><div className="flex flex-col items-center"><span>Capaian Pagu (%)</span><span>(11)</span><span>(10/9*100)</span></div></th>
                                    <th className="border-l border-b px-6 py-3 min-w-[120px]"><div className="flex flex-col items-center"><span>Keterangan Capaian Pagu</span><span>(12)</span></div></th>
                                </tr>
                            </thead>
                            <tbody>
                                 {rows.map((row, index) => {
                                     const target = row.targets[0];
                                     const hasRealisasi = target?.realisasi !== null
                                         && target?.realisasi !== undefined
                                         && String(target.realisasi).trim() !== "";
                                     const jenisLabel = row.jenisRenja === "KEGIATAN" ? "KEGIATAN" : "SUB KEGIATAN";
                                    const isFirstInProgram = index === 0 || (rows[index - 1]?.kodeProgram || "") !== (row.kodeProgram || "");
                                    const programNumber = rows.slice(0, index + 1).filter((r, i) => i === 0 || (rows[i - 1]?.kodeProgram || "") !== (r.kodeProgram || "")).length;
                                    // hitung berapa banyak group yang sama di baris (row) kegiatan dan subkegiatan
                                    const groupSize = isFirstInProgram
                                        ? rows.slice(index).findIndex((r, i) => i > 0 && (r.kodeProgram || "") !== (row.kodeProgram || "")) === -1
                                            ? rows.length - index
                                            : rows.slice(index).findIndex((r, i) => i > 0 && (r.kodeProgram || "") !== (row.kodeProgram || ""))
                                        : 0;
                                    return (
                                        <tr key={row.id}>
                                            {isFirstInProgram && (
                                                <td rowSpan={groupSize} className="border-x border-b border-emerald-500 py-4 px-3 text-center align-middle">
                                                    {programNumber}
                                                </td>
                                            )}
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-gray-800">{row.nama_pegawai || user?.firstName || "-"}</span>
                                                    <span className="text-sm text-gray-500">({row.nip || "-"})</span>
                                                </div>
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className="font-medium text-gray-800">
                                                        <span className={`text-xs font-bold ${row.jenisRenja === "KEGIATAN" ? "text-emerald-600" : "text-orange-600"}`}>
                                                            [{jenisLabel}]
                                                        </span>{" "}
                                                        {row.renja || "-"}
                                                    </span>
                                                    <span className="text-xs text-gray-500">({row.kodeRenja || "-"})</span>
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
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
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
                                                    <span>{formatRupiah(target?.realisasiPagu)}</span>
                                                    {canEditRealisasi && row.jenisRenja === "SUB_KEGIATAN" && (
                                                        <ButtonGreenBorder
                                                            className="w-full"
                                                            disabled={!!row.indikatorNull}
                                                            onClick={() => openModal(row, 'pagu')}
                                                        >
                                                            Realisasi
                                                        </ButtonGreenBorder>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                                {formatPercentageText(target?.capaianPagu || "-")}
                                            </td>
                                            <td className="border-r border-b border-emerald-500 px-6 py-4">
                                            <CapaianKeterangan buktiPendukung={target?.buktiPendukung}>{formatPercentageText(target?.keteranganCapaianPagu || "-")}</CapaianKeterangan>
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
                        Data renja kegiatan & sub kegiatan individu belum di sinkronisasi atau dikunci.
                    </div>
                )}
            </div>

            {canEditRealisasi && selectedRow && (
                <FormModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    title={`Realisasi Renja - ${selectedRow?.nip ?? selectedRow?.renja ?? ""}`}
                >
                    {selectedRow.jenisRenja === "KEGIATAN" ? (
                        <FormRealisasiRenjaTargetIndividuKegiatan
                            requestValues={selectedRow?.targets ?? []}
                            onClose={closeModal}
                            onSuccess={handleRealisasiSuccess}
                        />
                    ) : modalType === 'target' ? (
                        <FormRealisasiRenjaTargetIndividuSubKegiatan
                            requestValues={selectedRow?.targets ?? []}
                            onClose={closeModal}
                            onSuccess={handleRealisasiSuccess}
                        />
                    ) : (
                        <FormRealisasiRenjaPaguIndividuSubKegiatan
                            requestValues={selectedRow?.targets ?? []}
                            onClose={closeModal}
                            onSuccess={handleRealisasiSuccess}
                        />
                    )}
                </FormModal>
            )}

            {canEditRealisasi && selectedKeteranganRow && (
                <FormModal
                    isOpen={isKeteranganModalOpen}
                    onClose={handleCloseKeterangan}
                    title={`Keterangan - ${selectedKeteranganRow.renja ?? ""}`}
                >
                    <FormKeteranganRenjaIndividu
                        level={selectedKeteranganRow.jenisRenja === "KEGIATAN" ? "kegiatan" : "subkegiatan"}
                        kodeOpd={selectedKeteranganRow.targets[0]?.kodeOpd ?? effectiveKodeOpd ?? ""}
                        nip={selectedKeteranganRow.nip ?? effectiveNip ?? ""}
                        kode={selectedKeteranganRow.targets[0]?.renjaId ?? ""}
                        kodeIndikator={selectedKeteranganRow.targets[0]?.idIndikator ?? ""}
                        kodeTarget={selectedKeteranganRow.targets[0]?.targetId ?? ""}
                        kodePagu={selectedKeteranganRow.targets[0]?.kodePagu ?? ""}
                        tahun={activatedTahun ?? ""}
                        bulan={bulanName ?? ""}
                        levelPegawai={levelPegawai}
                        currentValue={selectedKeteranganRow.targets[0]?.keterangan}
                        onSuccess={(value) => {
                            setRows((previous) => previous.map((row) => row.id === selectedKeteranganRow.id
                                ? { ...row, targets: row.targets.map((target) => ({ ...target, keterangan: value })) }
                                : row));
                            handleCloseKeterangan();
                            refetch();
                        }}
                    />
                </FormModal>
            )}

            {canEditRealisasi && selectedFaktorRow && (
                <FormModal
                    isOpen={isFaktorPenunjangModalOpen}
                    onClose={handleCloseFaktorPenunjang}
                    title={`Faktor Penunjang - ${selectedFaktorRow?.renja ?? selectedFaktorRow?.nip ?? ""}`}
                >
                    {selectedFaktorRow.jenisRenja === "KEGIATAN" ? (
                        <FormFaktorPenunjangRenjaIndividuKegiatan
                            kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? effectiveKodeOpd ?? ""}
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
                    ) : (
                        <FormFaktorPenunjangRenjaIndividuSubKegiatan
                            kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? effectiveKodeOpd ?? ""}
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
                    )}
                </FormModal>
            )}

            {canEditRealisasi && selectedFaktorRow && (
                <FormModal
                    isOpen={isFaktorPenghambatModalOpen}
                    onClose={handleCloseFaktorPenghambat}
                    title={`Faktor Penghambat - ${selectedFaktorRow?.renja ?? selectedFaktorRow?.nip ?? ""}`}
                >
                    {selectedFaktorRow.jenisRenja === "KEGIATAN" ? (
                        <FormFaktorPenghambatRenjaIndividuKegiatan
                            kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? effectiveKodeOpd ?? ""}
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
                    ) : (
                        <FormFaktorPenghambatRenjaIndividuSubKegiatan
                            kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? effectiveKodeOpd ?? ""}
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
                    )}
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
                            <h2 className="text-lg font-semibold uppercase">Preview Cetak Renja Individu (Kegiatan & Sub Kegiatan)</h2>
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

export default KegiatanSubKegiatanTable;
