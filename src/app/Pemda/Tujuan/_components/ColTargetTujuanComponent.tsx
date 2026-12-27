import React from 'react';
import { ButtonGreenBorder } from "@/components/Global/Button/button";
import { formatPercentageText } from "@/lib/formatPercentageText";
import CapaianKeterangan from "@/components/Global/CapaianKeterangan";
import LongTextDetail from "@/components/Global/LongTextDetail";

type TargetColProps = {
  target: string;
  realisasi: string | number | null | undefined;
  satuan: string;
  capaian: string;
  keteranganCapaian: string;
  buktiPendukung?: string | null;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  keterangan?: string | null;
  canEdit: boolean;
  handleClick?: () => void;
  onEditFaktorPenunjang?: () => void;
  onEditFaktorPenghambat?: () => void;
  onEditKeterangan?: () => void;
  hasRealisasi?: boolean;
};

const convertToDisplayString = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return '';
  return value.toString().replace(/\./g, ',');
};

const ColTargetTujuanComponent: React.FC<TargetColProps> = ({ target, realisasi, satuan, capaian, keteranganCapaian, buktiPendukung, faktorPenunjang, faktorPenghambat, keterangan, canEdit, hasRealisasi: hasRealisasiProp, handleClick, onEditFaktorPenunjang, onEditFaktorPenghambat, onEditKeterangan }) => {
  const hasRealisasi = hasRealisasiProp ?? (realisasi !== null && realisasi !== undefined && String(realisasi).trim() !== '');

  return (
    <React.Fragment>
      <td className="border border-red-400 px-6 py-4 text-center">{convertToDisplayString(target)}</td>
      <td className="border border-red-400 px-6 py-4 text-center">
        <div className="flex flex-col items-center gap-2">
           <span>{convertToDisplayString(realisasi)}</span>
          {canEdit && handleClick && (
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
      <td className="border border-red-400 px-6 py-4"><CapaianKeterangan buktiPendukung={buktiPendukung}>{formatPercentageText(keteranganCapaian || '-')}</CapaianKeterangan></td>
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
    </React.Fragment>
  );
}

export default ColTargetTujuanComponent;
