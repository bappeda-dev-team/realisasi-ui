import React, { useState } from "react";
import { ButtonGreenBorder } from "@/components/Global/Button/button";
import { FormModal } from "@/components/Global/Modal";
import ColTargetTujuanComponent from "./ColTargetTujuanComponent";
import { TargetRealisasiCapaian, TujuanPemdaRealisasiGrouped } from "@/types";
import FormFaktorPenunjang from "./FormFaktorPenunjang";
import FormFaktorPenghambat from "./FormFaktorPenghambat";
import FormKeterangan from "./FormKeterangan";

interface RowTujuanComponentProps {
    no: number;
    tujuan: TujuanPemdaRealisasiGrouped;
    tahun: number;
    canEdit: boolean;
    handleOpenPrintPreview: () => void;
    handleOpenModal: (dataTargetRealisasi: TargetRealisasiCapaian[]) => void;
    bulanKey?: string;
    onFaktorSuccess?: () => void;
}

const RowTujuanComponent: React.FC<RowTujuanComponentProps> = ({
    no,
    tujuan,
    tahun,
    canEdit,
    handleOpenPrintPreview,
    handleOpenModal,
    bulanKey,
    onFaktorSuccess,
}) => {
    const indikatorList = tujuan.indikator ?? [];
    const [faktorTarget, setFaktorTarget] = useState<{
        target: TargetRealisasiCapaian;
        indikatorId: string;
        jenis: 'penunjang' | 'penghambat';
    } | null>(null);
    const [keteranganTarget, setKeteranganTarget] = useState<TargetRealisasiCapaian | null>(null);

    if (indikatorList.length === 0) {
        return <EmptyIndikatorRow no={no} tujuan={tujuan} tahun={tahun} handleOpenPrintPreview={handleOpenPrintPreview} />;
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
                    <tr key={`${tujuan.tujuanId}-${indikator.id || indikatorIndex}-${target?.targetId ?? `empty-${targetIndex}`}-${tahun}`}>
                        {indikatorIndex === 0 && targetIndex === 0 && (
                            <>
                                <td rowSpan={totalRows} className="border border-red-400 px-6 py-4 text-center">{no}</td>
                                <td rowSpan={totalRows} className="border border-red-400 px-6 py-4 text-left">{tujuan.tujuanPemda}</td>
                                <td rowSpan={totalRows} className="border border-red-400 px-6 py-4 text-left">{tujuan.visiMisi || "-"}</td>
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
                            <ColTargetTujuanComponent
                                target={target.target}
                                satuan={target.satuan}
                                 realisasi={String(target.realisasi ?? 0)}
                                 hasRealisasi={target.realisasi !== null && target.realisasi !== undefined && String(target.realisasi).trim() !== ''}
                            buktiPendukung={target.buktiPendukung}
                                capaian={target.capaian}
                                keteranganCapaian={target.keteranganCapaian}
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
                            <td className="border border-red-400 px-6 py-4 text-center" colSpan={6}>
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
                    <FormFaktorPenunjang
                        kodeTujuanPemda={tujuan.tujuanId}
                        kodeIndikator={faktorTarget.indikatorId}
                        kodeTarget={faktorTarget.target.targetId}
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
                    <FormFaktorPenghambat
                        kodeTujuanPemda={tujuan.tujuanId}
                        kodeIndikator={faktorTarget.indikatorId}
                        kodeTarget={faktorTarget.target.targetId}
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
                    <FormKeterangan
                        kodeTujuanPemda={tujuan.tujuanId}
                        kodeIndikator={keteranganTarget.indikatorId}
                        kodeTarget={keteranganTarget.targetId}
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
};

export default RowTujuanComponent;

const EmptyIndikatorRow: React.FC<{
    tujuan: any;
    no: number;
    tahun: number;
    handleOpenPrintPreview: () => void;
}> = ({ tujuan, no, tahun, handleOpenPrintPreview }) => {
    return (
        <tr key={tujuan.tujuanId}>
            <td className="border border-red-400 px-6 py-4 text-center">{no}</td>
            <td className="border border-red-400 px-6 py-4 text-left">{tujuan.tujuanPemda}</td>
            <td className="border border-red-400 px-6 py-4 text-left">{tujuan.visiMisi || "-"}</td>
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
