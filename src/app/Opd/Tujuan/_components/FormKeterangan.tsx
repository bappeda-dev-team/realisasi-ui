import React, { useState } from 'react';
import { ButtonSky } from '@/components/Global/Button/button';
import { LoadingButtonClip } from '@/components/Global/Loading';
import { getMonthKey } from '@/lib/months';
import { useSubmitData } from '@/hooks/useSubmitData';
import { TujuanOpdKeteranganResponse, TujuanOpdKeteranganPayload } from '@/types';

interface FormKeteranganProps {
  kodeOpd: string;
  kodeTujuanOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  tahun: string;
  bulan: string;
  currentValue: string;
  onSuccess: () => void;
}

const FormKeterangan: React.FC<FormKeteranganProps> = ({
  kodeOpd,
  kodeTujuanOpd,
  kodeIndikator,
  kodeTarget,
  tahun,
  bulan,
  currentValue,
  onSuccess,
}) => {
  const { submit, loading } = useSubmitData<TujuanOpdKeteranganResponse>({
    url: '/api/v1/realisasi/tujuan_opd/keterangan',
  });
  const [value, setValue] = useState(currentValue ?? '');
  const normalizedBulan = getMonthKey(bulan);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!normalizedBulan) {
      alert('Bulan tidak valid.');
      return;
    }

    const payload: TujuanOpdKeteranganPayload = {
      kodeOpd,
      kodeTujuanOpd,
      kodeIndikator,
      kodeTarget,
      tahun,
      bulan: normalizedBulan,
      keterangan: value,
    };
    const result = await submit(payload);

    if (result) {
      onSuccess();
    } else {
      alert('Terjadi kesalahan saat menyimpan keterangan');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="uppercase text-xs font-bold text-gray-700">Keterangan</label>
      <textarea
        className="w-full border rounded px-2 py-1 text-sm min-h-[100px]"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Masukkan keterangan..."
      />
      <ButtonSky className="w-full mt-3" type="submit" disabled={loading}>
        {loading ? (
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

export default FormKeterangan;
