'use client'

import React from 'react'
import { useFilterContext } from '@/context/FilterContext'
import { useUserContext } from '@/context/UserContext'
import { ROLES } from '@/constants/roles'
import { getMonthName } from '@/lib/months'
import Table from './Table'

const TujuanPage = () => {
    const { user } = useUserContext()
    const { activatedDinas, activatedTahun, activatedBulan, activatedLevelRole, activatedNamaPegawai } = useFilterContext()
    const monthLabel = getMonthName(activatedBulan)
    const canBypassNip = user?.roles.includes(ROLES.SUPER_ADMIN) || user?.roles.includes(ROLES.ADMIN_OPD);
    const needsOpdSelection = !activatedDinas
    const needsPegawaiSelection = canBypassNip && (!activatedLevelRole || !activatedNamaPegawai)

    if ((!user?.nip && !canBypassNip) || needsOpdSelection || !activatedTahun || !activatedBulan || needsPegawaiSelection) {
        return (
            <div className="p-5 bg-red-100 border-red-400 rounded text-red-700 my-5">
                {needsOpdSelection
                    ? 'Pilih dan aktifkan OPD, tahun, dan bulan agar data rekin individu muncul.'
                    : !activatedTahun || !activatedBulan
                        ? 'Pilih dan aktifkan tahun dan bulan agar data rekin individu muncul.'
                        : 'Pilih dan aktifkan Level Role dan Nama Pegawai agar data rekin individu muncul.'}
            </div>
        )
    }

    return (
        <div className="grid min-w-0 w-full gap-2">
            <div className="flex items-center mb-2">
                <h2 className="text-lg font-semibold">Rencana Kinerja Individu - {activatedTahun} - {monthLabel}</h2>
            </div>
            <Table />
        </div>
    )
}

export default TujuanPage
