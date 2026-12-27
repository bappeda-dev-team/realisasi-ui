import React, { useState } from "react";
import { ButtonGreenBorder } from "@/components/Global/Button/button";
import { FormModal } from "@/components/Global/Modal";
import { SasaranPemdaRealisasiGrouped, TargetRealisasiCapaianSasaran } from "@/types";
import { formatPercentageText } from "@/lib/formatPercentageText";
import CapaianKeterangan from "@/components/Global/CapaianKeterangan";
import LongTextDetail from "@/components/Global/LongTextDetail";
import FormFaktorPenunjangSasaran from "./FormFaktorPenunjangSasaran";
import FormFaktorPenghambatSasaran from "./FormFaktorPenghambatSasaran";
import FormKeteranganSasaran from "./FormKeteranganSasaran";

interface RowSasaranComponentProps {
  no: number;
  sasaran: SasaranPemdaRealisasiGrouped;
  tahun: number;
  canEdit: boolean;
  handleOpenPrintPreview: () => void;
  handleOpenModal: (dataTargetRealisasi: TargetRealisasiCapaianSasaran[]) => void;
  bulanKey?: string;
  onFaktorSuccess?: () => void;
}

export default function RowSasaranComponent({
  no,
  sasaran,
  tahun,
  canEdit,
  handleOpenPrintPreview,
  handleOpenModal,
  bulanKey,
  onFaktorSuccess,
}: RowSasaranComponentProps) {
  const indikatorList = sasaran.indikator ?? [];
  const [faktorTarget, setFaktorTarget] = useState<{
    target: TargetRealisasiCapaianSasaran;
    indikatorId: string;
    jenis: 'penunjang' | 'penghambat';
  } | null>(null);
  const [keteranganTarget, setKeteranganTarget] = useState<TargetRealisasiCapaianSasaran | null>(null);

  if (indikatorList.length === 0) {
    return <EmptyIndikatorRow no={no} sasaran={sasaran} tahun={tahun} handleOpenPrintPreview={handleOpenPrintPreview} />;
  }

  const totalRows = indikatorList.reduce((sum, ind) => {
    const targetCount = ind.targets?.length ?? 0;
    return sum + (targetCount > 0 ? targetCount : 1);
  }, 0);

  return (
    <>
      {indikatorList.map((indikator, indikatorIndex) => {
        const targetsForRows = (indikator.targets && indikator.targets.length > 0) ? indikator.targets : [null];
        const rowSpan = targetsForRows.length;

        return targetsForRows.map((target, targetIndex) => (
          <tr key={`${sasaran.sasaranId}-${indikator.id || indikatorIndex}-${target?.targetId ?? `empty-${targetIndex}`}-${tahun}`}>
            {indikatorIndex === 0 && targetIndex === 0 && (
              <>
                <td rowSpan={totalRows} className="border border-red-400 px-6 py-4 text-center">{no}</td>
                <td rowSpan={totalRows} className="border border-red-400 px-6 py-4 text-left">{sasaran.sasaranPemda}</td>
              </>
            )}
            {targetIndex === 0 && (
              <>
                <td rowSpan={rowSpan} className="border border-red-400 px-6 py-4 text-left">{indikator.indikator ?? "-"}</td>
                <td rowSpan={rowSpan} className="border border-red-400 px-6 py-4 text-left">{indikator.rumusPerhitungan || "-"}</td>
                <td rowSpan={rowSpan} className="border border-red-400 px-6 py-4 text-left">{indikator.sumberData || "-"}</td>
              </>
            )}
            {target ? (
              <ColTargetSasaran
                target={target.target}
                realisasi={target.realisasi}
                hasRealisasi={target.realisasi !== null && target.realisasi !== undefined && String(target.realisasi).trim() !== ''}
                capaian={target.capaian}
                keteranganCapaian={target.keteranganCapaian}
                buktiPendukung={target.buktiPendukung}
                faktorPenunjang={target.faktorPenunjang}
                faktorPenghambat={target.faktorPenghambat}
                keterangan={target.keterangan}
                canEdit={canEdit}
                handleClick={canEdit ? () => handleOpenModal([target]) : undefined}
                onEditFaktorPenunjang={canEdit ? () => setFaktorTarget({ target, indikatorId: indikator.id, jenis: 'penunjang' }) : undefined}
                onEditFaktorPenghambat={canEdit ? () => setFaktorTarget({ target, indikatorId: indikator.id, jenis: 'penghambat' }) : undefined}
                onEditKeterangan={canEdit ? () => setKeteranganTarget(target) : undefined}
              />
            ) : (
              <td
                colSpan={6}
                className="border border-red-400 px-6 py-4 text-center text-gray-400 italic"
              >
                Tidak ada target
              </td>
            )}
          </tr>
        ));
      })}

      {faktorTarget?.jenis === 'penunjang' && (
        <FormModal
          isOpen={true}
          onClose={() => setFaktorTarget(null)}
          title={`Faktor Penunjang - ${faktorTarget.target.indikator}`}
        >
          <FormFaktorPenunjangSasaran
            sasaranId={sasaran.sasaranId}
            indikatorId={faktorTarget.indikatorId}
            targetId={faktorTarget.target.targetId}
            tahun={String(tahun)}
            bulan={bulanKey ?? ''}
            currentValue={faktorTarget.target.faktorPenunjang ?? ''}
            onClose={() => setFaktorTarget(null)}
            onSuccess={() => {
              setFaktorTarget(null);
              onFaktorSuccess?.();
            }}
          />
        </FormModal>
      )}

      {faktorTarget?.jenis === 'penghambat' && (
        <FormModal
          isOpen={true}
          onClose={() => setFaktorTarget(null)}
          title={`Faktor Penghambat - ${faktorTarget.target.indikator}`}
        >
          <FormFaktorPenghambatSasaran
            sasaranId={sasaran.sasaranId}
            indikatorId={faktorTarget.indikatorId}
            targetId={faktorTarget.target.targetId}
            tahun={String(tahun)}
            bulan={bulanKey ?? ''}
            currentValue={faktorTarget.target.faktorPenghambat ?? ''}
            onClose={() => setFaktorTarget(null)}
            onSuccess={() => {
              setFaktorTarget(null);
              onFaktorSuccess?.();
            }}
          />
        </FormModal>
      )}

      {keteranganTarget && (
        <FormModal
          isOpen={true}
          onClose={() => setKeteranganTarget(null)}
          title={`Keterangan - ${keteranganTarget.indikator}`}
        >
          <FormKeteranganSasaran
            sasaranId={sasaran.sasaranId}
            indikatorId={keteranganTarget.indikatorId}
            targetId={keteranganTarget.targetId}
            tahun={String(tahun)}
            bulan={bulanKey ?? ''}
            currentValue={keteranganTarget.keterangan ?? ''}
            onSuccess={() => {
              setKeteranganTarget(null);
              onFaktorSuccess?.();
            }}
          />
        </FormModal>
      )}
    </>
  );
}

const EmptyIndikatorRow: React.FC<{
  sasaran: SasaranPemdaRealisasiGrouped;
  no: number;
  tahun: number;
  handleOpenPrintPreview: () => void;
}> = ({ sasaran, no, tahun, handleOpenPrintPreview }) => {
  return (
    <tr key={sasaran.sasaranId}>
      <td className="border border-red-400 px-6 py-4 text-center">{no}</td>
      <td className="border border-red-400 px-6 py-4 text-left">{sasaran.sasaranPemda}</td>
      <td className="border border-red-400 px-6 py-4 text-center text-red-600 font-medium">Data indikator tidak ada / belum di isi</td>
      <td className="border border-red-400 px-6 py-4 text-center">-</td>
      <td className="border border-red-400 px-6 py-4 text-center">-</td>
      <td className="border border-red-400 px-6 py-4 text-center">-</td>
      <td className="border border-red-400 px-6 py-4 text-center">
        <div className="flex flex-col items-center gap-2">
          <span>-</span>
          <ButtonGreenBorder className="w-full" disabled onClick={() => {}}>
            Realisasi
          </ButtonGreenBorder>
        </div>
      </td>
      <td className="border border-red-400 px-6 py-4 text-center">-</td>
      <td className="border border-red-400 px-6 py-4 text-center">-</td>
      <td className="border border-red-400 px-6 py-4 text-center">
        <div className="flex flex-col items-center gap-1">
          <span>-</span>
          <ButtonGreenBorder className="w-full max-w-[120px] text-xs py-0.5" disabled onClick={() => {}}>
            Faktor
          </ButtonGreenBorder>
        </div>
      </td>
      <td className="border border-red-400 px-6 py-4 text-center">
        <div className="flex flex-col items-center gap-1">
          <span>-</span>
          <ButtonGreenBorder className="w-full max-w-[120px] text-xs py-0.5" disabled onClick={() => {}}>
            Faktor
          </ButtonGreenBorder>
        </div>
      </td>
      <td className="border border-red-400 px-6 py-4 text-center">-</td>
    </tr>
  );
};

const convertToDisplayString = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return '';
  return value.toString().replace(/\./g, ',');
};

const ColTargetSasaran: React.FC<{
  target: string;
  realisasi: number | null | undefined;
  capaian: string;
  keteranganCapaian: string;
  buktiPendukung?: string | null;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  keterangan?: string | null;
  canEdit?: boolean;
  handleClick?: () => void;
  onEditFaktorPenunjang?: () => void;
  onEditFaktorPenghambat?: () => void;
  onEditKeterangan?: () => void;
  hasRealisasi?: boolean;
}> = ({ target, realisasi, capaian, keteranganCapaian, buktiPendukung, faktorPenunjang, faktorPenghambat, keterangan, canEdit, hasRealisasi: hasRealisasiProp, handleClick, onEditFaktorPenunjang, onEditFaktorPenghambat, onEditKeterangan }) => {
  const hasRealisasi = hasRealisasiProp ?? (realisasi !== null && realisasi !== undefined && String(realisasi).trim() !== '');

  return (
    <>
      <td className="border border-red-400 px-6 py-4 text-center">{convertToDisplayString(target)}</td>
      <td className="border border-red-400 px-6 py-4 text-center">
        <div className="flex flex-col items-center gap-2">
          <span>{convertToDisplayString(realisasi ?? 0)}</span>
          {handleClick && (
            <ButtonGreenBorder
              className="w-full"
              onClick={handleClick}
            >
              Realisasi
            </ButtonGreenBorder>
          )}
        </div>
      </td>
      <td className="border border-red-400 px-6 py-4 text-center">{capaian ? formatPercentageText(capaian).replace(/%$/, "") : "-"}</td>
      <td className="border border-red-400 px-6 py-4"><CapaianKeterangan buktiPendukung={buktiPendukung}>{formatPercentageText(keteranganCapaian || "-")}</CapaianKeterangan></td>
      <td className="border border-red-400 px-6 py-4">
        <div className="flex flex-col items-center gap-1">
           <LongTextDetail
             value={faktorPenunjang}
             title="Detail Faktor Penunjang"
             actionLabel="Ubah Faktor"
             inlineActionLabel="Faktor"
             onAction={canEdit ? onEditFaktorPenunjang : undefined}
             actionDisabled={!hasRealisasi}
           />
        </div>
      </td>
      <td className="border border-red-400 px-6 py-4">
        <div className="flex flex-col items-center gap-1">
           <LongTextDetail
             value={faktorPenghambat}
             title="Detail Faktor Penghambat"
             actionLabel="Ubah Faktor"
             inlineActionLabel="Faktor"
             onAction={canEdit ? onEditFaktorPenghambat : undefined}
             actionDisabled={!hasRealisasi}
           />
        </div>
      </td>
      <td className="border border-red-400 px-6 py-4 text-left">
        <div className="flex flex-col items-center gap-1">
           <LongTextDetail
             value={keterangan}
             title="Detail Kesimpulan"
             actionLabel="Ubah Keterangan"
             inlineActionLabel="Keterangan"
             onAction={canEdit ? onEditKeterangan : undefined}
           />
        </div>
      </td>
    </>
  );
};
