import React from 'react'
import { IkuPemda, IkuPemdaTargetRealisasiCapaian } from '@/types'
import { ButtonGreenBorder } from "@/components/Global/Button/button";
import { formatPercentageText } from '@/lib/formatPercentageText';
import CapaianKeterangan from '@/components/Global/CapaianKeterangan';
import LongTextDetail from '@/components/Global/LongTextDetail';

interface RowIkuComponentProps {
    no: number;
    ikuPemda: IkuPemda;
    tahun: number;
    dataTargetRealisasi: IkuPemdaTargetRealisasiCapaian[];
    handleOpenPrintPreview: () => void;
}

export default function RowIkuComponent({
    no,
    ikuPemda,
    tahun,
    dataTargetRealisasi,
    handleOpenPrintPreview
}: RowIkuComponentProps) {
    const targetList = dataTargetRealisasi.filter(r => r.indikatorId === ikuPemda.indikator_id && r.tahun === tahun.toString());

    return (
        <>
            <tr key={ikuPemda.indikator_id}>
                <td className="border-x border-b border-sky-500 py-4 px-3 text-center">{no}</td>
                <td className="border-r border-b border-sky-500 px-6 py-4 text-left">{ikuPemda.indikator}</td>
                <td className="border-r border-b border-sky-500 px-6 py-4 text-center">{ikuPemda.asal_iku}</td>
                <td className="border-r border-b border-sky-500 px-6 py-4 text-left">{ikuPemda.rumus_perhitungan}</td>
                <td className="border-r border-b border-sky-500 px-6 py-4 text-left">{ikuPemda.sumber_data}</td>
                {targetList.length > 0 ? (
                    targetList.map((target, idx) => (
                        <ColTargetIku
                            key={target.targetRealisasiId || idx}
                            target={target.target}
                            realisasi={target.realisasi}
                            keteranganCapaian={target.keteranganCapaian}
                            capaian={target.capaian}
                            buktiPendukung={target.buktiPendukung}
                        />
                    ))
                ) : (
                    <td colSpan={4} className="border border-sky-500 px-6 py-4 text-center text-gray-400 italic">
                        Tidak ada target
                    </td>
                )}
                <td className="border-r border-b border-sky-500 px-6 py-4 text-center">
                    <LongTextDetail
                        value={targetList.length > 0 ? targetList[0].faktorPenunjang : null}
                        title="Detail Faktor Penunjang"
                    />
                </td>
                <td className="border-r border-b border-sky-500 px-6 py-4 text-center">
                    <LongTextDetail
                        value={targetList.length > 0 ? targetList[0].faktorPenghambat : null}
                        title="Detail Faktor Penghambat"
                    />
                </td>
            </tr>
        </>
    )
}

const ColTargetIku: React.FC<{
    target: string;
    realisasi: number;
    keteranganCapaian: string | null;
    capaian: string;
    buktiPendukung?: string | null;
}> = ({
    target,
    realisasi,
    keteranganCapaian,
    capaian,
    buktiPendukung
}) => {
        return (
            <>
                <td className="border border-sky-500 px-6 py-4 text-center">{target}</td>
                <td className="border border-sky-500 px-6 py-4 text-center">{realisasi}</td>
                <td className="border border-sky-500 px-6 py-4 text-center">{formatPercentageText(capaian).replace(/%$/, "")}</td>
                <td className="border border-sky-500 px-6 py-4"><CapaianKeterangan buktiPendukung={buktiPendukung}>{keteranganCapaian || "-"}</CapaianKeterangan></td>
            </>
        );
    }
