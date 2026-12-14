'use client'

import React, { useEffect, useState } from "react";
import { ButtonGreenBorder, ButtonSky } from "@/components/Global/Button/button";
import { FormModal } from "@/components/Global/Modal";
import { ToastSuccess } from "@/components/Global/Alert";
import { LoadingBeat } from "@/components/Global/Loading";
import FormRealisasiRenaksiIndividu from "./_components/FormRealisasiRenaksiIndividu";
import FormFaktorPenunjangRenaksiIndividu from "./_components/FormFaktorPenunjangRenaksiIndividu";
import FormFaktorPenghambatRenaksiIndividu from "./_components/FormFaktorPenghambatRenaksiIndividu";
import FormKeteranganRenaksiIndividu from "./_components/FormKeteranganRenaksiIndividu";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useFilterContext } from "@/context/FilterContext";
import { useUserContext } from "@/context/UserContext";
import { useFetchData } from "@/hooks/useFetchData";
import { getMonthKey, getMonthName } from "@/lib/months";
import { formatPercentageText } from "@/lib/formatPercentageText";
import CapaianKeterangan from "@/components/Global/CapaianKeterangan";
import { RenaksiOpdPenetapanResponse, RenaksiTarget, JenisRealisasiValue } from "@/types";
import OpdTable, { mapPenetapanToRenaksiRows } from "@/app/Opd/Renaksi/Table";
import { getEffectiveUserLevel } from "@/lib/userLevelStyle";
import { ROLES } from "@/constants/roles";
import { canEditIndividuRenaksiRealisasi } from "@/lib/rbac";
import { getSessionId } from "@/lib/session";
import { TbRefresh } from "react-icons/tb";

interface RenaksiRow {
  id: number;
  renaksi: string;
  nama_pegawai: string;
  nip: string;
  rekin: string;
  targets: RenaksiTarget[];
  anggaran: string;
}

const Table = () => {
  const [rows, setRows] = useState<RenaksiRow[]>([]);
  const [selectedRow, setSelectedRow] = useState<RenaksiRow | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [pdfFileName, setPdfFileName] = useState<string>("renaksi-individu.pdf");
  const [previewDoc, setPreviewDoc] = useState<jsPDF | null>(null);
  const [selectedFaktorRow, setSelectedFaktorRow] = useState<RenaksiRow | null>(null);
  const [isFaktorPenunjangModalOpen, setIsFaktorPenunjangModalOpen] = useState(false);
  const [isFaktorPenghambatModalOpen, setIsFaktorPenghambatModalOpen] = useState(false);
  const [isKeteranganModalOpen, setIsKeteranganModalOpen] = useState(false);
  const [isSuccessToastOpen, setIsSuccessToastOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const { activatedDinas, activatedTahun, activatedBulan, namaDinas, activatedLevelRole, activatedNamaPegawai } = useFilterContext();
  const { user } = useUserContext();
  const canBypassNip = user?.roles.includes(ROLES.SUPER_ADMIN) || user?.roles.includes(ROLES.ADMIN_OPD);
  const isAdmin = user?.roles?.includes(ROLES.SUPER_ADMIN) || user?.roles?.includes(ROLES.ADMIN_OPD);
  const isOpdScopedView = canBypassNip && Boolean(activatedDinas);

  const effectiveLevel = getEffectiveUserLevel(user, activatedLevelRole);
  const levelPegawai = (activatedLevelRole || effectiveLevel || "").toLowerCase();
  const isLevel1 = effectiveLevel === ROLES.LEVEL_1;
  const canEditRealisasi = !isLevel1 && canEditIndividuRenaksiRealisasi(user, activatedLevelRole) && !isOpdScopedView;
  const dataLabel = isLevel1 ? "OPD" : "Individu";

  const getHeaderColor = (level: string | undefined) => {
    switch (level) {
      case ROLES.LEVEL_1: return 'bg-red-600 text-white';
      case ROLES.LEVEL_2: return 'bg-blue-600 text-white';
      case ROLES.LEVEL_3: return 'bg-green-600 text-white';
      case ROLES.LEVEL_4: return 'bg-orange-600 text-white';
      default: return 'bg-emerald-500 text-white';
    }
  };

  const formatRupiah = (value: any): string => {
    if (value === null || value === undefined || value === "-" || isNaN(Number(value))) return "-";
    return new Intl.NumberFormat("id-ID", {
      style: "decimal",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(value));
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
  let apiUrl = null;
  if (user && kodeOpd && yearLabel && monthKey) {
    if (isLevel1) {
      apiUrl = `/api/v1/realisasi/renaksi_opd/${encodeURIComponent(kodeOpd)}/tahun/${encodeURIComponent(yearLabel)}/penetapan?bulan=${encodeURIComponent(monthKey)}`;
    } else {
      let safeNip = null;
      if (isOpdScopedView && activatedNamaPegawai) {
          safeNip = activatedNamaPegawai.replace(/-$/, "");
      } else if (!isOpdScopedView && nip) {
          safeNip = nip.replace(/-$/, "");
      }

      if (safeNip) {
           apiUrl = `/api/v1/realisasi/renaksi_individu/nip/${encodeURIComponent(safeNip)}/kodeOpd/${encodeURIComponent(kodeOpd)}/tahun/${encodeURIComponent(yearLabel)}/levelPegawai/${encodeURIComponent(levelPegawai)}/penetapan/renaksi_individu?bulan=${encodeURIComponent(monthKey)}`;
      }
    }
  }

  const { data, loading, error, refetch } = useFetchData<any>({
    url: apiUrl,
  });
  const opdPayload: RenaksiOpdPenetapanResponse | undefined = isLevel1 ? (data?.data ?? data) : undefined;
  const opdRows = mapPenetapanToRenaksiRows(
    Array.isArray(opdPayload?.renaksi_opds) ? opdPayload.renaksi_opds : [],
  );

  useEffect(() => {
    const payload = data?.data ?? data;

    if (isLevel1 || !payload || !user || !Array.isArray(payload.rekins)) {
      setRows([]);
      return;
    }

    const namaPegawai = payload.nama || [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() || user.username || "-";

    const flattened: RenaksiRow[] = [];
    let idCounter = 1;

    payload.rekins.forEach((rekin: any) => {
      const firstIndikator = Array.isArray(rekin.indikator_pk) ? rekin.indikator_pk[0] : null;
      const firstTargetPk = Array.isArray(firstIndikator?.target_pk) ? firstIndikator.target_pk[0] : null;

      rekin.renaksis?.forEach((renaksi: any) => {
        renaksi.pelaksanaans?.forEach((pelaksanaan: any) => {
          flattened.push({
            id: idCounter++,
            renaksi: renaksi.nama_renaksi ?? "-",
            nama_pegawai: namaPegawai,
            nip: payload.pegawai_id ?? user?.nip ?? "-",
            rekin: rekin.rekin ?? "-",
            targets: [
              {
                targetRealisasiId: pelaksanaan.id,
                 renaksiId: renaksi.kode_renaksi,
                 renaksi: renaksi.nama_renaksi ?? "-",
                 nip: payload.pegawai_id ?? user?.nip ?? "-",
                 levelPegawai,
                 namaPegawai,
                rekinId: rekin.kode_pk,
                rekin: rekin.rekin ?? "-",
                targetId: pelaksanaan.kode_pelaksanaan,
                target: pelaksanaan.bobot_pelaksanaan,
                realisasi: pelaksanaan.realisasi,
                satuan: "%",
                tahun: yearLabel ?? "",
                bulan: pelaksanaan.bulan_pelaksanaan.toString(),
                jenisRealisasi: (pelaksanaan.jenis_realisasi as JenisRealisasiValue) ?? null,
                capaian: pelaksanaan.capaian ?? "-",
                keteranganCapaian: pelaksanaan.keterangan_capaian ?? "-",
                faktorPenunjang: pelaksanaan.faktor_penunjang || "-",
                 faktorPenghambat: pelaksanaan.faktor_penghambat || "-",
                 buktiPendukung: pelaksanaan.bukti_pendukung || null,
                 keteranganBuktiPendukung: pelaksanaan.keterangan_bukti_pendukung || null,
                 keterangan: pelaksanaan.keterangan || null,
                rencanaKinerja: rekin.rekin ?? "-",
                kodeOpd: payload.kode_opd ?? "",
                anggaran: String(renaksi.anggaran_renaksi ?? "-"),
                kodeRekin: rekin.kode_pk,
                kodeSasaranOpd: rekin.kode_sasaran_opd ?? null,
                kodeIndikatorSasaranOpd: firstIndikator?.kode_indikator_sasaran_opd ?? null,
                kodeTargetSasaranOpd: firstTargetPk?.kode_target_sasaran_opd ?? null,
                paguAnggaran: renaksi.anggaran_renaksi,
              },
            ],
            anggaran: String(renaksi.anggaran_renaksi ?? "-"),
          });
        });
      });
    });

    setRows(flattened);
  }, [data, user, monthKey, yearLabel, isLevel1]);

  const monthColumnLabel = `${activatedTahun} - ${monthLabel}`;

  const openModal = (row: RenaksiRow) => {
    if (!canEditRealisasi) return;
    setSelectedRow(row);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRow(null);
  };

  const handleOpenFaktorPenunjang = (row: RenaksiRow) => {
    if (!canEditRealisasi) return;
    setSelectedFaktorRow(row);
    setIsFaktorPenunjangModalOpen(true);
  };

  const handleCloseFaktorPenunjang = () => {
    setIsFaktorPenunjangModalOpen(false);
    setSelectedFaktorRow(null);
  };

  const handleOpenFaktorPenghambat = (row: RenaksiRow) => {
    if (!canEditRealisasi) return;
    setSelectedFaktorRow(row);
    setIsFaktorPenghambatModalOpen(true);
  };

  const handleCloseFaktorPenghambat = () => {
    setIsFaktorPenghambatModalOpen(false);
    setSelectedFaktorRow(null);
  };

  const handleOpenKeterangan = (row: RenaksiRow) => {
    if (!canEditRealisasi) return;
    setSelectedFaktorRow(row);
    setIsKeteranganModalOpen(true);
  };

  const handleCloseKeterangan = () => {
    setIsKeteranganModalOpen(false);
    setSelectedFaktorRow(null);
  };

  const handleRealisasiSuccess = (updatedTargets: RenaksiTarget[]) => {
    if (!selectedRow) return;
    setRows((previous) =>
      previous.map((row) =>
        row.id === selectedRow.id ? { ...row, targets: updatedTargets } : row
      )
    );
    setIsModalOpen(false);
    setSelectedRow(null);
    setIsSuccessToastOpen(true);
    refetch();
  };

  const createPdfDocument = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "a3",
    });

    const periodLabel = `${monthColumnLabel}`;
    const opdTitle = namaDinas ? ` - ${namaDinas}` : "";

    doc.setFontSize(14);
    doc.text(`Renaksi ${dataLabel}${opdTitle}`, 40, 40);
    doc.setFontSize(10);
    doc.text(`Periode: ${periodLabel}`, 40, 58);

    const tableHead = isLevel1 ? [[
      "No", "Kode Renaksi", "Rencana Aksi", "Sasaran Kinerja", "Subkegiatan",
      "Anggaran (Rp)", "Target (%)", "Realisasi (%)", "Capaian (%)",
       "Keterangan Capaian", "Faktor Penunjang", "Faktor Penghambat",
    ]] : [[
      "No",
      "Sasaran Kinerja",
      "Nama Pemilik",
      "Rencana Aksi",
      "Anggaran (Rp)",
      "Target (%)",
      "Realisasi (%)",
      "Capaian (%)",
       "Keterangan Capaian",
       "Faktor Penunjang",
       "Faktor Penghambat",
       "Keterangan",
    ]];

    const tableBody: any[] = [];

    if (isLevel1) {
      opdRows.forEach((row, index) => tableBody.push([
        index + 1,
        row.kodeRencanaAksiOpd || "-",
        row.namaRenaksi,
        row.kodeSasaranOpd,
        `${row.namaSubkegiatan} (${row.kodeSubkegiatan})`,
        formatRupiah(row.anggaran),
        row.target ?? "-",
        row.realisasi ?? "-",
        formatPercentageText(row.capaian ?? "-").replace(/%$/, ""),
        formatPercentageText(row.keteranganCapaian ?? "-"),
        row.faktorPenunjang || "-",
        row.faktorPenghambat || "-",
      ]));
    } else rows.forEach((item, index) => {
      const targets = item.targets.length ? item.targets : [null];

      targets.forEach((target, targetIndex) => {
        const detailRow = [
          target?.target || "-",
          target?.realisasi ?? 0,
          formatPercentageText(target?.capaian || "-").replace(/%$/, ""),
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
            { content: item.renaksi || "-", rowSpan: targets.length },
            { content: formatRupiah(item.anggaran), rowSpan: targets.length },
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
    const fileName = `renaksi-${dataLabel.toLowerCase()}-${safeYearLabel}-${safeMonthLabel}.pdf`;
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

  const handleSync = async () => {
    if (!isLevel1 || !kodeOpd || !yearLabel) return;

    setIsSyncing(true);
    setSyncError(null);

    try {
      const response = await fetch(
        `/api/v1/realisasi/renaksi_opd/${encodeURIComponent(kodeOpd)}/tahun/${encodeURIComponent(yearLabel)}/sync/penetapan`,
        {
          method: "POST",
          headers: {
            "X-Session-Id": getSessionId() ?? "",
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || errorData?.error || "Gagal melakukan sinkronisasi data renaksi OPD.");
      }

      await refetch();
    } catch (error: any) {
      console.error("Error during sync:", error);
      setSyncError(error?.message || "Terjadi kesalahan saat sinkronisasi data.");
    } finally {
      setIsSyncing(false);
    }
  };

  const renderActionButtons = () => (
    <div className="flex justify-end gap-4 mb-2 mr-2 mt-2">
      {isLevel1 && (
        <ButtonSky
          className="px-5 py-2 text-base font-medium"
          onClick={() => setIsSyncModalOpen(true)}
          disabled={isSyncing || loading || !kodeOpd || !yearLabel}
        >
          {isSyncing ? (
            <div className="flex items-center gap-2">
              <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
              <span>Syncing...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <TbRefresh size={20} />
              <span>Sinkronisasi Penetapan</span>
            </div>
          )}
        </ButtonSky>
      )}
      <button type="button" onClick={handleOpenPrintPreview} className="rounded-lg border border-emerald-500 px-5 py-2 text-base font-medium text-emerald-700 hover:bg-emerald-50">
        Cetak
      </button>
    </div>
  );

  const renderSyncModals = () => (
    <>
      {isSyncModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setIsSyncModalOpen(false)}></div>
          <div className="relative z-10 w-full max-w-sm rounded-lg bg-white p-6 shadow-lg text-center">
            <h2 className="text-xl font-semibold mb-2">Konfirmasi Sinkronisasi</h2>
            <p className="text-gray-600 mb-6">Apakah Anda ingin melakukan sinkronisasi penetapan?</p>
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

      {syncError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSyncError(null)}></div>
          <div className="relative z-10 w-full max-w-sm rounded-lg bg-white p-6 shadow-lg text-center">
            <h2 className="text-xl font-semibold mb-2">Gagal Sinkronisasi</h2>
            <p className="text-gray-600 mb-6">{syncError}</p>
            <button
              type="button"
              onClick={() => setSyncError(null)}
              className="rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700 w-full"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );

  const infoMessage = !user || (!isLevel1 && !user?.nip && !canBypassNip)
    ? "Silakan login terlebih dahulu untuk melihat data renaksi individu."
    : !kodeOpd || (canBypassNip && !activatedDinas)
      ? `Pilih dan aktifkan OPD, tahun, dan bulan agar data renaksi ${dataLabel} muncul.`
      : !activatedTahun
        ? `Pilih dan aktifkan tahun agar data renaksi ${dataLabel} muncul.`
        : !monthKey
          ? "Silakan pilih bulan terlebih dahulu melalui dropdown pilih bulan di header."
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
        {renderActionButtons()}
        {renderSyncModals()}
        <div className="rounded border border-emerald-200 px-4 py-6 text-center">
          <LoadingBeat loading={true} />
          <p className="text-sm text-gray-600 mt-2">
            Memuat data renaksi {dataLabel}...
          </p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        {renderActionButtons()}
        {renderSyncModals()}
        <div className="rounded border border-red-300 px-4 py-6 text-center text-sm text-red-700">
          Gagal memuat data renaksi: {error}
        </div>
      </>
    );
  }

  if (!(isLevel1 ? opdRows.length : rows.length)) {
    return (
      <>
        {renderActionButtons()}
        {renderSyncModals()}
        <div className="rounded border border-red-200 px-4 py-6 text-center text-sm text-gray-600">
          {isLevel1 ? "Data renaksi OPD belum tersedia atau belum dikunci." : "Data renaksi individu belum dikunci."}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="m-2 rounded-t-xl">
        {renderActionButtons()}
        <div className="overflow-auto">
          {isLevel1 ? (
            <OpdTable
              rows={opdRows}
              onPrint={handleOpenPrintPreview}
              headerColor={headerColor}
            />
          ) : <table id="print-area-renaksi" className="w-full">
          <thead>
            <tr className={`text-xm ${headerColor}`}>
              <td
                rowSpan={2}
                className="border-r border-b px-6 py-3 max-w-[100px] text-center"
              >
                <div className="flex flex-col items-center"><span>No</span><span>(1)</span></div>
              </td>
              <td
                rowSpan={2}
                className="border-r border-b px-6 py-3 min-w-[180px]"
              >
                <div className="flex flex-col items-center"><span>Sasaran Kinerja</span><span>(2)</span></div>
              </td>
              <td
                rowSpan={2}
                className="border-r border-b px-6 py-3 min-w-[200px]"
              >
                <div className="flex flex-col items-center"><span>Nama Pemilik</span><span>(3)</span></div>
              </td>
              <td
                rowSpan={2}
                className="border-r border-b px-6 py-3 min-w-[400px] text-center"
              >
                <div className="flex flex-col items-center"><span>Rencana Aksi</span><span>(4)</span></div>
              </td>
              <td
                rowSpan={2}
                className="border-r border-b px-6 py-3 min-w-[150px] text-center"
              >
                <div className="flex flex-col items-center"><span>Anggaran (Rp)</span><span>(5)</span></div>
              </td>
              <th
                colSpan={4}
                className="border-l border-b px-6 py-3 min-w-[100px]"
              >
                Realisasi - Renaksi
              </th>
              <th
                rowSpan={2}
                className="border-l border-b px-6 py-3 min-w-[250px] text-center"
              >
                <div className="flex flex-col items-center"><span>Faktor Penunjang</span><span>(10)</span></div>
              </th>
              <th
                rowSpan={2}
                className="border-l border-b px-6 py-3 min-w-[250px] text-center"
              >
                <div className="flex flex-col items-center"><span>Faktor Penghambat</span><span>(11)</span></div>
              </th>
              <th
                rowSpan={2}
                className="border-l border-b px-6 py-3 min-w-[250px] text-center"
              >
                <div className="flex flex-col items-center"><span>Keterangan</span><span>(12)</span></div>
              </th>
            </tr>
            <tr className={headerColor}>
              <th className="border-l border-b px-6 py-3 min-w-[50px]"><div className="flex flex-col items-center"><span>Target (%)</span><span>(6)</span></div></th>
              <th className="border-l border-b px-6 py-3 min-w-[50px]">
                <div className="flex flex-col items-center"><span>Realisasi (%)</span><span>(7)</span></div>
              </th>
              <th className="border-l border-b px-6 py-3 min-w-[50px]"><div className="flex flex-col items-center"><span>Capaian (%)</span><span>(8)</span><span>(7/6*100)</span></div></th>
              <th className="border-l border-b px-6 py-3 min-w-[150px]"><div className="flex flex-col items-center"><span>Keterangan Capaian</span><span>(9)</span></div></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const target = row.targets[0];
              const isTargetActive = target?.bulan === (monthKey || "0");
              const isRealisasiFilled = target?.realisasi !== null && target?.realisasi !== undefined && Number(target.realisasi) !== 0;
              return (
                <tr key={row.id} className={isTargetActive ? "bg-blue-50" : "bg-white opacity-70"}>
                  <td className="border-x border-b border-emerald-500 py-4 px-3 text-center">
                    {index + 1}
                  </td>
                  <td className="border-r border-b border-emerald-500 px-6 py-4">
                    {row.rekin || "-"}
                  </td>
                  <td className="border-r border-b border-emerald-500 px-6 py-4">
                    {row.nama_pegawai || "-"} ({row.nip || "-"})
                  </td>
                  <td className="border-r border-b border-emerald-500 px-6 py-4">
                    {row.renaksi || "-"}
                  </td>
                  <td className="border-r border-b border-emerald-500 px-6 py-4 whitespace-nowrap">
                    {formatRupiah(row.anggaran)}
                  </td>
                  <td className="border-r border-b border-emerald-500 px-6 py-4">
                    {target?.target || "-"}
                  </td>
                  <td className="border-r border-b border-emerald-500 px-6 py-4">
                    <div className="flex flex-col items-center gap-2">
                      <span>{target?.realisasi ?? 0}</span>
                      {canEditRealisasi && isTargetActive && (
                        <ButtonGreenBorder
                          className="w-full"
                          onClick={() => openModal(row)}
                        >
                          Realisasi
                        </ButtonGreenBorder>
                      )}
                    </div>
                  </td>
                  <td className="border-r border-b border-emerald-500 px-10 py-4">
                    {formatPercentageText(target?.capaian || "-").replace(/%$/, "")}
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
                          onClick={isRealisasiFilled ? () => handleOpenFaktorPenunjang(row) : undefined}
                          disabled={!isRealisasiFilled}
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
                          onClick={isRealisasiFilled ? () => handleOpenFaktorPenghambat(row) : undefined}
                          disabled={!isRealisasiFilled}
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
          </table>}
        </div>
      </div>
      {canEditRealisasi && (
        <FormModal
          isOpen={isModalOpen}
          onClose={closeModal}
          title={`Realisasi Renaksi - ${selectedRow?.nama_pegawai ?? selectedRow?.renaksi ?? ""}`}
        >
          <FormRealisasiRenaksiIndividu
            requestValues={selectedRow?.targets ?? []}
            onClose={closeModal}
            onSuccess={handleRealisasiSuccess}
          />
        </FormModal>
      )}

      {canEditRealisasi && (
        <FormModal
          isOpen={isFaktorPenunjangModalOpen}
          onClose={handleCloseFaktorPenunjang}
          title={`Faktor Penunjang - ${selectedFaktorRow?.renaksi ?? ""}`}
        >
          <FormFaktorPenunjangRenaksiIndividu
            renaksiId={selectedFaktorRow?.targets[0]?.renaksiId ?? ""}
            targetId={selectedFaktorRow?.targets[0]?.targetId ?? ""}
            tahun={String(activatedTahun ?? "")}
            bulan={String(activatedBulan ?? "")}
            levelPegawai={levelPegawai}
            nip={selectedFaktorRow?.nip ?? ""}
            currentValue={selectedFaktorRow?.targets[0]?.faktorPenunjang ?? ""}
            kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? ""}
            kodeRekin={selectedFaktorRow?.targets[0]?.kodeRekin ?? ""}
            onClose={handleCloseFaktorPenunjang}
            onSuccess={() => { handleCloseFaktorPenunjang(); refetch(); }}
          />
        </FormModal>
      )}
      {canEditRealisasi && (
        <FormModal
          isOpen={isFaktorPenghambatModalOpen}
          onClose={handleCloseFaktorPenghambat}
          title={`Faktor Penghambat - ${selectedFaktorRow?.renaksi ?? ""}`}
        >
          <FormFaktorPenghambatRenaksiIndividu
            renaksiId={selectedFaktorRow?.targets[0]?.renaksiId ?? ""}
            targetId={selectedFaktorRow?.targets[0]?.targetId ?? ""}
            tahun={String(activatedTahun ?? "")}
            bulan={String(activatedBulan ?? "")}
            levelPegawai={levelPegawai}
            nip={selectedFaktorRow?.nip ?? ""}
            currentValue={selectedFaktorRow?.targets[0]?.faktorPenghambat ?? ""}
            kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? ""}
            kodeRekin={selectedFaktorRow?.targets[0]?.kodeRekin ?? ""}
            onClose={handleCloseFaktorPenghambat}
            onSuccess={() => { handleCloseFaktorPenghambat(); refetch(); }}
          />
        </FormModal>
      )}
      {canEditRealisasi && (
        <FormModal
          isOpen={isKeteranganModalOpen}
          onClose={handleCloseKeterangan}
          title={`Keterangan - ${selectedFaktorRow?.renaksi ?? ""}`}
        >
          <FormKeteranganRenaksiIndividu
            renaksiId={selectedFaktorRow?.targets[0]?.renaksiId ?? ""}
            targetId={selectedFaktorRow?.targets[0]?.targetId ?? ""}
            tahun={String(activatedTahun ?? "")}
            bulan={String(activatedBulan ?? "")}
            levelPegawai={levelPegawai}
            nip={selectedFaktorRow?.nip ?? ""}
            currentValue={selectedFaktorRow?.targets[0]?.keterangan ?? ""}
            kodeOpd={selectedFaktorRow?.targets[0]?.kodeOpd ?? ""}
            kodeRekin={selectedFaktorRow?.targets[0]?.kodeRekin ?? ""}
            onSuccess={() => { handleCloseKeterangan(); refetch(); }}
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
              <h2 className="text-lg font-semibold uppercase">Preview Cetak Renaksi Individu</h2>
              <p className="text-sm text-gray-600">Periksa tampilan sebelum mengunduh PDF.</p>
            </div>

            <div className="h-[70vh] overflow-hidden rounded border border-gray-300">
              {pdfPreviewUrl ? (
                <iframe
                  title={`Preview PDF Renaksi ${dataLabel}`}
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

      {renderSyncModals()}
      <ToastSuccess
        isOpen={isSuccessToastOpen}
        onClose={() => setIsSuccessToastOpen(false)}
        message="Realisasi tersimpan dan otomatis tersinkron ke Renaksi OPD."
        duration={3000}
      />
    </>
  );
};

export default Table;
