export type JenisRealisasi = "NAIK" | "TURUN";
export type JenisRealisasiValue = JenisRealisasi | null;

export type User = {
  id?: string;
  username: string;
  firstName: string;
  lastName?: string;
  roles: string[];
  nip?: string;
  kode_opd?: string;
};

export interface Tematik {
  tematik_id: number;
  nama_tematik: string;
  subtematik: SubTematik[];
}

export interface SubTematik {
  subtematik_id: number;
  nama_subtematk: string;
  jenis_pohon: string;
  level_pohon: number;
  is_active: true;
  sasaran_pemda: SasaranPemda[];
}

export interface Indikator {
  id: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  target: Target[];
}

export interface Target {
  id: string;
  tahun: string;
  target: string;
  satuan: string;
}

export interface Periode {
  tahun_awal: string;
  tahun_akhir: string;
  jenis_periode: string;
}

export interface TujuanPemda {
  id: number;
  id_misi: number;
  misi: string;
  tujuan_pemda: string;
  periode: Periode;
  indikator: Indikator[];
}

export interface PerencanaanTujuanPemda {
  pokin_id: number;
  nama_tematik: string;
  jenis_pohon: string;
  level_pohon: number;
  is_active: boolean;
  keterangan: string;
  tahun_pokin: string;
  tujuan_pemda: TujuanPemda[];
}

export interface PerencanaanTujuanPemdaResponse {
  code: number;
  status: string;
  data: PerencanaanTujuanPemda[];
}

export interface RealisasiTujuan {
  id: number;
  visi: string;
  misi: string;
  kode_tujuan_pemda: string;
  kode_indikator: string;
  kode_target: string;
  realisasi: number;
  realisasi_bulanan?: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  faktor_penunjang: string;
  faktor_penghambat: string;
  tujuan_pemda: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  definisi_operasional: string;
  target: number;
  capaian: number;
  hasil_capaian: string;
  jenis_realisasi: string;
  created_by: string;
  last_modified_by: string;
  bukti_pendukung: string;
  keterangan_bukti_pendukung: string;
  keterangan?: string | null;
}

export type RealisasiTujuanResponse = RealisasiTujuan[];

export interface TargetRealisasiCapaian {
  targetRealisasiId: number | null;
  tujuanPemda: string;
  tujuanId: string;
  visiMisi: string;
  indikatorId: string;
  indikator: string;
  rumusPerhitungan: string;
  sumberData: string;
  targetId: string;
  target: string;
  realisasi: number;
  realisasiBulanan?: number | null;
  capaian: string;
  keteranganCapaian: string;
  jenisRealisasi?: JenisRealisasiValue;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  satuan: string;
  tahun: string;
  bulan: string;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface TujuanPemdaRealisasiGroupedIndikator {
  id: string;
  indikator: string;
  rumusPerhitungan: string;
  sumberData: string;
  targets: TargetRealisasiCapaian[];
}

export interface TujuanPemdaRealisasiGrouped {
  tujuanId: string;
  tujuanPemda: string;
  visiMisi: string;
  indikator: TujuanPemdaRealisasiGroupedIndikator[];
}

export interface TujuanRequest {
  targetRealisasiId: number | null;
  kodeTujuanPemda: string;
  kodeIndikator: string;
  kodeTarget: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface SasaranRequest {
  targetRealisasiId: number | null;
  kodeSasaranPemda: string;
  kodeIndikator: string;
  kodeTarget: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface Modal<T> {
  item: T | null;
  isOpen: boolean;
  onClose: () => void;
}

export interface FormProps<T, L> {
  requestValues: T | null;
  onClose: () => void;
  onSuccess?: (updatedValue: L) => void;
}

export type FetchResponse<T> = {
  data?: T;
  loading: boolean;
  error?: string;
};

export type SubmitResponse<T> = {
  submit: (payload: any) => Promise<T | undefined>;
  loading: boolean;
  error?: string;
  data?: T;
};

export type SetState<T> = React.Dispatch<React.SetStateAction<T>>;

export type RealisasiSasaranResponse = RealisasiSasaran[];

export interface RealisasiSasaran {
  id: number;
  sasaranId: string;
  sasaran: string;
  indikatorId: string;
  indikator: string;
  rumusPerhitungan?: string | null;
  sumberData?: string | null;
  targetId: string;
  target: string;
  realisasi: number;
  satuan: string;
  tahun: string;
  jenisRealisasi: JenisRealisasiValue;
  status: "UNCHECKED" | "CHECKED";
  createdDate: string;
  lastModifiedDate: string;
  version: number;
  capaian: string;
  keteranganCapaian?: string | null;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface SasaranData {
  id: number;
  kodeOpd: string;
  nip: string;
  kodeSasaran: string;
  sasaran: string;
  tahun: string;
  bulan: string;
  status: "CHECKED" | "UNCHECKED";
  createdBy: string;
  lastModifiedBy: string;
  version: number;
}

export interface RenaksiHierarchyData {
  id: number;
  sasaranId: number;
  kodeOpd: string;
  nip: string;
  kodeRenaksi: string;
  renaksi: string;
  tahun: string;
  bulan: string;
  status: "CHECKED" | "UNCHECKED";
  createdBy: string;
  lastModifiedBy: string;
  version: number;
}

export interface IndikatorHierarchyData {
  id: number;
  renaksiId: number;
  kodeIndikator: string;
  indikator: string;
  kodeOpd: string;
  nip: string;
  tahun: string;
  bulan: string;
  createdBy: string;
  lastModifiedBy: string;
  version: number;
}

export interface TargetHierarchyData {
  id: number;
  indikatorRenaksiId: number;
  kodeTarget: string;
  kodeOpd: string;
  nip: string;
  tahun: string;
  bulan: string;
  paguAnggaran: number;
  target: number;
  realisasi: number;
  jenisRealisasi: JenisRealisasiValue;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
  keteranganCapaian: string;
  capaian: string;
  satuan: string;
}

export interface RenaksiIndividuHierarchyResponse {
  sasaran: SasaranData;
  renaksis: RenaksiHierarchyData[];
  indikators: IndikatorHierarchyData[];
  targets: TargetHierarchyData[];
}

export interface RenaksiIndividuItem {
  id: number;
  kodeOpd: string;
  nip: string;
  kodeSasaran: string;
  sasaran: string;
  kodeRenaksi: string;
  renaksi: string;
  kodeIndikator: string;
  indikator: string;
  kodeTarget: string;
  target: number;
  paguAnggaran: number;
  realisasi: number;
  tahun: string;
  bulan: string;
  satuan: string;
  status: string;
  jenisRealisasi: JenisRealisasiValue;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
  capaian: string;
  keteranganCapaian: string;
}

export interface RenaksiTarget {
  targetRealisasiId: number | null;
  renaksiId: string;
  renaksi: string;
  nip: string;
  levelPegawai?: string;
  namaPegawai?: string;
  rekinId: string;
  rekin: string;
  targetId: string;
  target: number;
  realisasi: number | null;
  satuan: string;
  bulan?: string | null;
  tahun: string;
  jenisRealisasi: JenisRealisasiValue;
  capaian?: string;
  keteranganCapaian?: string | null;
  rencanaKinerja?: string;
  kodeOpd?: string;
  anggaran?: string | null;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  kodeRekin?: string;
  kodeSasaranOpd?: string | null;
  kodeIndikatorSasaranOpd?: string | null;
  kodeTargetSasaranOpd?: string | null;
  paguAnggaran?: number;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface RenaksiRealisasiRequest {
  id: number;
  kodeOpd: string;
  nip: string;
  kodeSasaran: string;
  kodeRenaksi: string;
  kodeIndikator: string;
  kodeTarget: string;
  target: number;
  realisasi: number | null;
  jenisRealisasi: JenisRealisasiValue;
  paguAnggaran: number;
  tahun: string;
  bulan: string;
}

export interface RenaksiIndividuRealisasiRequest {
  targetRealisasiId: number | null;
  kodeOpd: string;
  nip: string;
  levelPegawai: string;
  kodeRekin: string;
  kodeRenaksi: string;
  kodePelaksanaan: string;
  realisasi: number | null;
  tahun: string;
  bulan: string;
  satuan: string;
  jenisRealisasi: JenisRealisasiValue;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
}

export interface RenaksiIndividuRealisasiResponse {
  id: number;
  kode_opd: string;
  nip: string;
  kode_rekin: string;
  kode_renaksi: string;
  kode_pelaksanaan: string;
  realisasi: number;
  bobot_pelaksanaan: number;
  capaian: number;
  keterangan_capaian: string;
  tahun: string;
  bulan: string;
  satuan: string;
  status: string;
  jenis_realisasi: JenisRealisasiValue;
  faktor_penunjang: string;
  faktor_penghambat: string;
  bukti_pendukung?: string | null;
  keterangan_bukti_pendukung?: string | null;
  created_by: string;
  last_modified_by: string;
}

export interface RekinTarget {
  targetRealisasiId: number | null;
  rekinId: string;
  rekin: string;
  nip: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan?: string;
  jenisRealisasi: JenisRealisasiValue;
  capaian?: string | null;
  keteranganCapaian?: string | null;
  idSasaran?: string | null;
  sasaran?: string | null;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  kodeOpd?: string | null;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface RekinRealisasiRequest {
  kodeOpd: string;
  nip: string;
  kodePkRekin: string;
  kodeSasaranOpd?: string;
  kodeIndikatorPKrekin: string;
  kodeTargetPKrekin: string;
  realisasi: number | null;
  jenisRealisasi: JenisRealisasiValue;
  tahun: string;
  levelPegawai: string;
  bulan: string;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface RekinData {
  id: number;
  kodeOpd: string;
  nip: string;
  kodePkRekin: string;
  kodeSasaranOpd: string;
  rekin: string;
  tahun: string;
  bulan: string;
  status: string;
  nama_pegawai?: string | null;
  createdBy: string;
  lastModifiedBy: string;
}

export interface IndikatorData {
  id: number;
  rekinId: number;
  kodeIndikatorPkRekin: string;
  namaIndikatorPkRekin: string;
  kodeOpd: string;
  nip: string;
  tahun: string;
  bulan: string;
  createdBy: string;
  lastModifiedBy: string;
}

export interface TargetData {
  id: number;
  indikatorRekinId: number;
  kodeTargetPkRekin: string;
  kodeOpd: string;
  nip: string;
  tahun: string;
  bulan: string;
  target: number;
  realisasi: number | null;
  jenisRealisasi: string;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
  keteranganCapaian: string | null;
  satuan: string;
  capaian: string;
}

export interface RekinIndividuResponse {
  id: number;
  kode_opd: string;
  nip: string;
  tahun: string;
  bulan: string;
  kode_pk_rekin: string;
  kode_indikator_pk_rekin: string;
  kode_target_pk_rekin: string;
  kode_sasaran_opd: string;
  realisasi: number | null;
  jenis_realisasi: string;
  faktor_penunjang: string;
  faktor_penghambat: string;
  created_by: string;
  last_modified_by: string;
  capaian?: number | null;
  keterangan_capaian?: string | null;
  bukti_pendukung?: string | null;
  keterangan_bukti_pendukung?: string | null;
}

// ===== Rekin Individu - Penetapan (from penetapan endpoint) =====
export interface RekinPenetapanTarget {
  id: number;
  kode_target_pk: string;
  kode_target_sasaran_opd?: string
  tahun: number;
  target: number;
  satuan: string;
  realisasi: number | null;
  capaian: number;
  keterangan_capaian: string;
  faktor_penunjang: string;
  faktor_penghambat: string;
  jenis_realisasi: string;
  keterangan?: string | null;
}

export interface RekinPenetapanIndikator {
  id: number;
  kode_indikator_pk: string;
  kode_indikator_sasaran_opd?: string;
  nama_indikator_pk: string;
  target_pk: RekinPenetapanTarget[];
}

export interface RekinPenetapanItem {
  id: number;
  kode_pk: string;
  rekin: string;
  versi: number;
  indikator_pk: RekinPenetapanIndikator[];
}

export interface RekinIndividuPenetapanResponse {
  pegawai_id: string;
  nama: string;
  kode_opd: string;
  tahun_aktif: number;
  bulan: number;
  level_pegawai?: string;
  rekins: RekinPenetapanItem[];
}

export interface PerencanaanSasaranPemdaResponse {
  code: number;
  status: string;
  data: TematikSasaranPemda[];
}

export interface TematikSasaranPemda {
  tematik_id: number;
  nama_tematik: string;
  subtematik: SubTematikSasaranPemda[];
}

export interface SubTematikSasaranPemda {
  subtematik_id: number;
  nama_subtematik: string;
  jenis_pohon: string;
  level_pohon: number;
  is_active: boolean;
  sasaran_pemda: SasaranPemda[];
}

export interface SasaranPemda {
  id_sasaran_pemda: number;
  sasaran_pemda: string;
  periode: Periode;
  indikator: Indikator[];
}

export interface IkuPemdaTargetRealisasiCapaian {
  targetRealisasiId: string | null;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number;
  keteranganCapaian: string | null;
  faktorPenunjang: string | null;
  faktorPenghambat: string | null;
  capaian: string;
  satuan: string;
  tahun: string;
  jenisRealisasi: JenisRealisasiValue;
  jenisIku: "TUJUAN" | "SASARAN" | null;
  buktiPendukung?: string | null;
}

export interface IkuPemdaRealisasi {
  id: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  tahun: string;
  realisasi: number;
  satuan: string;
  capaian: string;
  jenisRealisasi: JenisRealisasiValue;
  jenisIku: "TUJUAN" | "SASARAN" | null;
  keteranganCapaian?: string | null;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
}

export type IkuPemdaRealisasiResponse = IkuPemdaRealisasi[];

export interface IkuPemda {
  indikator_id: string;
  asal_iku: string;
  indikator: string;
  is_active: boolean;
  rumus_perhitungan: string;
  sumber_data: string;
  target: Target[];
}

export interface IkuPemdaPerencanaanResponse {
  code: number;
  status: string;
  data: IkuPemda[];
}

export interface TargetRealisasiCapaianSasaran {
  targetRealisasiId: number | null;
  sasaranPemda: string;
  sasaranId: string;
  indikatorId: string;
  indikator: string;
  rumusPerhitungan: string;
  sumberData: string;
  targetId: string;
  target: string;
  realisasi: number;
  capaian: string;
  keteranganCapaian: string;
  jenisRealisasi?: JenisRealisasiValue;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  satuan: string;
  tahun: string;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface SasaranPemdaRealisasiGroupedIndikator {
  id: string;
  indikator: string;
  rumusPerhitungan: string;
  sumberData: string;
  targets: TargetRealisasiCapaianSasaran[];
}

export interface SasaranPemdaRealisasiGrouped {
  sasaranId: string;
  sasaranPemda: string;
  indikator: SasaranPemdaRealisasiGroupedIndikator[];
}

export interface TujuanOpdPerencanaan {
  id_tujuan_opd: string;
  tujuan: string;
  tahun_awal: string;
  tahun_akhir: string;
  jenis_periode: string;
  indikator: IndikatorTujuanOpd[];
}

export interface IndikatorTujuanOpd {
  id: string;
  id_tujuan_opd: number;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  target: TargetIndikatorTujuanOpd[];
}

export interface TargetIndikatorTujuanOpd {
  id: string;
  indikator_id: string;
  tahun: string;
  target: string;
  satuan: string;
}

export interface InfoOpd {
  kode_urusan: string;
  urusan: string;
  kode_bidang_urusan: string;
  nama_bidang_urusan: string;
  kode_opd: string;
  nama_opd: string;
  tujuan_opd: TujuanOpdPerencanaan[];
}

export interface TujuanOpdPerencanaanResponse {
  code: number;
  status: string;
  data: InfoOpd[];
}

export interface TujuanOpdTargetRealisasiCapaian {
  targetRealisasiId: number | null;
  tujuanOpd: string;
  tujuanId: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  capaian: string;
  keteranganCapaian: string;
  jenisRealisasi?: JenisRealisasiValue;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  satuan: string;
  tahun: string;
  kodeOpd: string;
  rumusPerhitungan: string;
  sumberData: string;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
}

export interface TujuanOpdRealisasi {
  id: number;
  tujuanId: string;
  tujuan: string;
  indikatorId: string;
  indikator: string;
  bulan: string;
  rumusPerhitungan?: string | null;
  sumberData?: string | null;
  targetId: string;
  target: string;
  realisasi: number;
  satuan: string;
  tahun: string;
  jenisRealisasi: JenisRealisasiValue;
  kodeOpd: string;
  status: "UNCHECKED" | "CHECKED";
  createdDate: string;
  lastModifiedDate: string;
  version: number;
  capaian: string;
  keteranganCapaian?: string | null;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
}


export interface TujuanOpdRealisasiGroupedIndikator {
  id: string;
  indikator: string;
  rumusPerhitungan: string;
  sumberData: string;
  targets: TujuanOpdTargetRealisasiCapaian[];
}

export interface TujuanOpdRealisasiGrouped {
  tujuanId: string;
  tujuanOpd: string;
  indikator: TujuanOpdRealisasiGroupedIndikator[];
}

export interface TujuanOpdRealisasiRequest {
  targetRealisasiId: number | null;
  tujuanId: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: string;
  kodeOpd: string;
  rumusPerhitungan: string;
  sumberData: string;
}

// ===== Tujuan OPD - Penetapan (from penetapan-service) =====
export interface TujuanOpdPenetapanTarget {
  kode_target: string;
  target: number;
  satuan: string;
  realisasi: number | null;
  capaian: number | null;
  keterangan_capaian: string | null;
  jenis_realisasi?: JenisRealisasiValue;
  faktor_penunjang?: string | null;
  faktor_penghambat?: string | null;
  bukti_pendukung?: string | null;
  keterangan_bukti_pendukung?: string | null;
  keterangan?: string | null;
}

export interface TujuanOpdPenetapanIndikator {
  id: number;
  kode_indikator: string;
  indikator: string;
  rumus_perhitungan?: string | null;
  sumber_data?: string | null;
  definisi_operasional?: string | null;
  targets: TujuanOpdPenetapanTarget[];
}

export interface TujuanOpdPenetapanTujuan {
  id: number;
  kode_tujuan_opd: string;
  tujuan_opd: string;
  indikators: TujuanOpdPenetapanIndikator[];
}

export interface TujuanOpdPenetapanResponse {
  kode_opd: string;
  tahun: number;
  bulan: number | null;
  tujuanOpds: TujuanOpdPenetapanTujuan[];
}

// ===== Tujuan OPD - Realisasi (nested response from realisasi service) =====
export interface TujuanOpdRealisasiTarget {
  id: number;
  kode_target: string;
  target: number;
  satuan: string;
  tahun: number;
  bulan: number;
  realisasi: number;
  capaian: number;
  keterangan_capaian: string;
  faktor_penunjang?: string | null;
  faktor_penghambat?: string | null;
}

export interface TujuanOpdRealisasiIndikator {
  id: number;
  kode_indikator: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  definisi_operasional: string;
  tahun: number;
  bulan: number;
  targets: TujuanOpdRealisasiTarget[];
}

export interface TujuanOpdRealisasiItem {
  id: number;
  kode_opd: string;
  kode_tujuan_opd: string;
  tujuan_opd: string;
  tahun: number;
  bulan: number;
  indikators: TujuanOpdRealisasiIndikator[];
}

export interface TujuanOpdRealisasiResponse {
  id: number;
  kode_opd: string;
  tahun: number;
  bulan: number;
  kode_tujuan_opd: string;
  kode_indikator: string;
  kode_target: string;
  realisasi: number;
  faktor_penunjang: string;
  faktor_penghambat: string;
  tujuan_opd: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  definisi_operasional: string;
  target: number;
  satuan: string;
  capaian: number;
  keterangan_capaian: string;
  jenis_realisasi: string;
  created_by: string;
  last_modified_by: string;
}

export interface TujuanOpdRealisasiPayload {
  kodeTujuanOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  realisasi: number | null;
  jenisRealisasi: JenisRealisasiValue;
  tahun: string;
  bulan: string;
  kodeOpd: string;
  buktiPendukung?: string;
  keteranganBuktiPendukung?: string;
}

export interface TujuanOpdFaktorPenunjangPayload {
  kodeOpd: string;
  kodeTujuanOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  tahun: string;
  bulan: string;
  faktorPenunjang: string;
}

export interface TujuanOpdFaktorPenunjangResponse {
  id: number;
  kodeOpd: string;
  tahun: string;
  bulan: string;
  kodeTujuanOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  realisasi: number;
  jenisRealisasi: string;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
}

// ===== Tujuan OPD - POST Faktor Penghambat =====
export interface TujuanOpdFaktorPenghambatPayload {
  kodeOpd: string;
  kodeTujuanOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  tahun: string;
  bulan: string;
  faktorPenghambat: string;
}

export interface TujuanOpdKeteranganPayload {
  kodeOpd: string;
  kodeTujuanOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  tahun: string;
  bulan: string;
  keterangan: string;
}

export interface TujuanOpdKeteranganResponse {
  id: number;
  kodeOpd: string;
  tahun: string;
  bulan: string;
  kodeTujuanOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  realisasi: number;
  jenisRealisasi: string;
  faktorPenunjang: string;
  faktorPenghambat: string;
  buktiPendukung: string;
  keteranganBuktiPendukung: string;
  keterangan: string;
  createdBy: string;
  createdDate: string;
  lastModifiedDate: string;
  lastModifiedBy: string;
}

export interface TujuanOpdFaktorPenghambatResponse {
  id: number;
  kodeOpd: string;
  tahun: string;
  bulan: string;
  kodeTujuanOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  realisasi: number;
  jenisRealisasi: string;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
}

export interface SasaranOpdPerencanaanResponse {
  code: number;
  status: string;
  data: PohonSasaranOpd[];
}

interface PohonSasaranOpd {
  id_pohon: number;
  nama_pohon: string;
  jenis_pohon: string;
  tahun_pohon: string;
  level_pohon: number;
  sasaran_opd: SasaranOpdPerencanaan[];
}

export interface SasaranOpdPerencanaan {
  id: number;
  nama_sasaran_opd: string;
  id_tujuan_opd: number;
  nama_tujuan_opd: string;
  tahun_awal: string;
  tahun_akhir: string;
  jenis_periode: string;
  indikator: Indikator[];
}

export interface SasaranOpdPenetapanTarget {
  kode_target: string;
  satuan: string;
  target: number;
  realisasi: number;
  capaian: number;
  keterangan_capaian: string;
  faktor_penunjang?: string | null;
  faktor_penghambat?: string | null;
}

export interface SasaranOpdPenetapanIndikator {
  kode_indikator: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  definisi_operasional: string;
  targets: SasaranOpdPenetapanTarget[];
}

export interface SasaranOpdPenetapanSasaran {
  id: number;
  kode_sasaran_opd: string;
  sasaran_opd: string;
  faktor_penunjang?: string | null;
  faktor_penghambat?: string | null;
  indikators: SasaranOpdPenetapanIndikator[];
}

export interface SasaranOpdPenetapanResponse {
  kode_opd: string;
  tahun: number;
  bulan: number;
  sasaranOpds: SasaranOpdPenetapanSasaran[];
}

export interface SasaranOpdRealisasiPayload {
  kodeSasaranOpd: string;
  kodeIndikatorSasaranOpd: string;
  kodeTargetSasaranOpd: string;
  realisasi: number;
  tahun: number;
  bulan: number;
  kodeOpd: string;
}

export interface SasaranOpdRealisasiPenetapanTarget {
  id: number;
  kode_target: string;
  target: number;
  satuan: string;
  tahun: number;
  bulan: number;
  realisasi: number;
  capaian: number;
  keterangan_capaian: string;
}

export interface SasaranOpdRealisasiPenetapanIndikator {
  id: number;
  kode_indikator: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  definisi_operasional: string;
  tahun: number;
  bulan: number;
  targets: SasaranOpdRealisasiPenetapanTarget[];
}

export interface SasaranOpdRealisasiPenetapanItem {
  id: number;
  kode_opd: string;
  kode_sasaran_opd: string;
  sasaran_opd: string;
  tahun: number;
  bulan: number;
  indikators: SasaranOpdRealisasiPenetapanIndikator[];
}

export interface SasaranOpdRealisasiPenetapanResponse {
  kode_opd: string;
  tahun: number;
  sasaran_opds: SasaranOpdRealisasiPenetapanItem[];
}

export interface SasaranOpdRealisasi {
  id: number;
  renjaId: string;
  renja: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  kodeOpd: string;
  rumusPerhitungan?: string | null;
  sumberData?: string | null;
  status: "UNCHECKED" | "CHECKED";
  createdDate: string;
  lastModifiedDate: string;
  version: number;
  capaian: string;
  keteranganCapaian?: string | null;
}

export type SasaranOpdRealisasiResponse = SasaranOpdRealisasi[];

export interface SasaranOpdTargetRealisasiCapaian {
  targetRealisasiId: number | null;
  renja: string;
  renjaId: string;
  sasaranOpd?: string;
  sasaranId?: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number;
  capaian: string;
  keteranganCapaian: string;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  satuan: string;
  tahun: string;
  kodeOpd: string;
  rumusPerhitungan: string;
  sumberData: string;
  buktiPendukung?: string | null;
}

export interface SasaranOpdRealisasiGroupedIndikator {
  id: string;
  indikator: string;
  rumusPerhitungan: string;
  sumberData: string;
  targets: SasaranOpdTargetRealisasiCapaian[];
}

export interface SasaranOpdRealisasiGrouped {
  renjaId: string;
  renja: string;
  indikator: SasaranOpdRealisasiGroupedIndikator[];
}

export interface SasaranOpdPenetapanGrouped {
  sasaranId: string;
  sasaranOpd: string;
  indikator: SasaranOpdRealisasiGroupedIndikator[];
}

export interface RenaksiOpdPenetapanRealisasi {
  tahun: number | null;
  bulan: number | null;
  target: number | null;
  realisasi: number | null;
  capaian: number | null;
  keterangan_capaian: string | null;
  faktor_penunjang: string | null;
  faktor_penghambat: string | null;
  bukti_pendukung?: string | null;
}

export interface RenaksiOpdPenetapanItem {
  kode_rencana_aksi_opd: string;
  nama_renaksi: string;
  kode_opd: string;
  kode_sasaran_opd: string;
  kode_pk: string;
  nama_pk: string;
  pegawai_id: string;
  kode_subkegiatan: string;
  nama_subkegiatan: string;
  anggaran_renaksi: number | null;
  tahun: number | null;
  tw1: number | null;
  tw2: number | null;
  tw3: number | null;
  tw4: number | null;
  realisasi: RenaksiOpdPenetapanRealisasi | null;
}

export interface RenaksiOpdPenetapanResponse {
  kode_opd: string;
  tahun_aktif: number | null;
  bulan: number | null;
  versi: number | null;
  is_locked: boolean | null;
  renaksi_opds: RenaksiOpdPenetapanItem[];
}

export interface RenaksiOpdFaktorRequest {
  kodeOpd: string;
  tahun: string;
  bulan: string;
  kodeRencanaAksiOpd: string;
  faktorPenunjang?: string;
  faktorPenghambat?: string;
}

export interface SasaranOpdRealisasiRequest {
  targetRealisasiId: number | null;
  renjaId: string;
  indikatorId: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: string;
  kodeOpd: string;
  rumusPerhitungan: string;
  sumberData: string;
}

// ===== Sasaran OPD - POST Faktor Penunjang =====
export interface SasaranOpdFaktorPenunjangPayload {
  kodeOpd: string;
  kodeSasaranOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  tahun: string;
  bulan: string;
  faktorPenunjang: string;
}

export interface SasaranOpdFaktorPenunjangResponse {
  id: number;
  kodeOpd: string;
  tahun: string;
  bulan: string;
  kodeSasaranOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  realisasi: number;
  jenisRealisasi: string;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
}

// ===== Sasaran OPD - POST Faktor Penghambat =====
export interface SasaranOpdFaktorPenghambatPayload {
  kodeOpd: string;
  kodeSasaranOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  tahun: string;
  bulan: string;
  faktorPenghambat: string;
}

export interface SasaranOpdFaktorPenghambatResponse {
  id: number;
  kodeOpd: string;
  tahun: string;
  bulan: string;
  kodeSasaranOpd: string;
  kodeIndikator: string;
  kodeTarget: string;
  realisasi: number;
  jenisRealisasi: string;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
}

export interface RenjaTargetIndividuResponse {
  id: number;
  renjaId: string;
  renja: string;
  kodeRenja: string;
  jenisRenja: "PROGRAM" | "KEGIATAN" | "SUB_KEGIATAN";
  nama_pegawai?: string | null;
  nip: string;
  idIndikator: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  status: "CHECKED" | "UNCHECKED";
  createdBy: string;
  lastModifiedBy: string;
  createdDate: string;
  lastModifiedDate: string;
  capaian: string;
  keteranganCapaian: string;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
}

export type RenjaTargetIndividuResponseList = RenjaTargetIndividuResponse[];

export interface RenjaTarget {
  targetRealisasiId: number | null;
  renjaId: string;
  renja: string;
  kodeRenja: string;
  jenisRenja: string;
  nip: string;
  idIndikator: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan?: string;
  jenisRealisasi: JenisRealisasiValue;
  capaian?: string;
  keteranganCapaian?: string;
  pagu?: number | null;
  realisasiPagu?: number | null;
  satuanPagu?: string;
  capaianPagu?: string;
  keteranganCapaianPagu?: string;
  faktorPenunjang?: string | null;
  faktorPenghambat?: string | null;
  kodeOpd?: string;
  kodePagu?: string;
  targetRealisasi?: number;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
  keterangan?: string | null;
  kodePk?: string;
}

export interface RenjaBatchRequest {
  targetRealisasiId: number | null;
  kodeRenja: string;
  jenisRenja: string;
  nip: string;
  idIndikator: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number;
  satuan: string;
  tahun: string;
  bulan?: string;
  jenisRealisasi: string;
}

export interface RenjaPaguIndividuResponse {
  id: number;
  renjaId: string;
  renja: string;
  kodeRenja: string;
  jenisRenja: "PROGRAM" | "KEGIATAN" | "SUB_KEGIATAN";
  nama_pegawai?: string | null;
  nip: string;
  idIndikator: string;
  indikator: string;
  pagu: number;
  realisasi: number;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  status: "CHECKED" | "UNCHECKED";
  createdBy: string;
  lastModifiedBy: string;
  createdDate: string;
  lastModifiedDate: string;
  version: number;
  capaian: string;
  keteranganCapaian: string;
}

export type RenjaPaguIndividuResponseList = RenjaPaguIndividuResponse[];

// ===== Renja Individu - Subkegiatan (new combined endpoint) =====
export interface RenjaSubKegiatanFaktorPenunjangRequest {
  kode_opd: string;
  kode_subkegiatan: string;
  kode_indikator: string;
  kode_target: string;
  tahun: string;
  bulan: string;
  faktorPenunjang: string;
}

export interface RenjaSubKegiatanFaktorPenghambatRequest {
  kode_opd: string;
  kode_subkegiatan: string;
  kode_indikator: string;
  kode_target: string;
  tahun: string;
  bulan: string;
  faktorPenghambat: string;
}

export interface RenjaSubKegiatanIndividuResponse {
  id: number;
  kodeOpd: string;
  tahun: string;
  bulan: string;
  nip: string;
  kodeSubKegiatan: string;
  subKegiatan: string;
  kodeIndikator: string;
  indikator: string;
  kodeTarget: string;
  kodePagu: string;
  targetPagu?: number;
  pagu?: number;
  targetRealisasi: number;
  realisasiTarget: number;
  realisasiPagu: number;
  jenisRealisasi: string;
  capaianTarget?: number;
  keteranganCapaianTarget?: string;
  capaian?: number;
  keteranganCapaian?: string;
  capaianPagu?: number;
  keteranganCapaianPagu?: string;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
}

export type RenjaSubKegiatanIndividuResponseList = RenjaSubKegiatanIndividuResponse[];

// ===== Renja Individu - Program (program-level combined endpoint) =====
export interface RenjaProgramIndividuResponse {
  id: number;
  kodeOpd: string;
  tahun: string;
  bulan: string;
  nip: string;
  kodeProgram: string;
  program: string;
  kodeIndikator: string;
  indikator: string;
  kodeTarget: string;
  kodePagu: string;
  pagu: number;
  target: number;
  realisasiTarget: number;
  realisasi?: number;
  jenisRealisasi: string;
  capaianTarget: number;
  keteranganCapaianTarget: string;
  capaian?: number;
  keteranganCapaian?: string;
  faktorPenunjang: string;
  faktorPenghambat: string;
  createdBy: string;
  lastModifiedBy: string;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
}

export type RenjaProgramIndividuResponseList = RenjaProgramIndividuResponse[];

// ===== Renja Individu - Kegiatan (kegiatan-level combined endpoint) =====
export interface RenjaKegiatanIndividuResponse {
  id: number;
  kodeOpd: string;
  tahun: string;
  bulan: string;
  nip: string;
  kodeKegiatan: string;
  kegiatan: string;
  kodeIndikator: string;
  indikator: string;
  kodeTarget: string;
  kodePagu: string;
  pagu: number;
  target: number;
  realisasiTarget: number;
  realisasi?: number;
  jenisRealisasi: string;
  capaianTarget: number;
  capaian?: number;
  keteranganCapaianTarget: string;
  keteranganCapaian?: string;
  faktorPenunjang?: string;
  faktorPenghambat?: string;
  createdBy?: string;
  lastModifiedBy?: string;
  buktiPendukung?: string | null;
  keteranganBuktiPendukung?: string | null;
}

export type RenjaKegiatanIndividuResponseList = RenjaKegiatanIndividuResponse[];

export interface RenjaIndividuPenetapanTarget {
  id: number;
  kode_target: string;
  tahun: number;
  target: number;
  satuan: string;
  realisasi_target: number | null;
  realisasi_pagu: number | null;
  capaian_target: number | null;
  keterangan_capaian_target: string | null;
  capaian_pagu: number | null;
  keterangan_capaian_pagu: string | null;
  faktor_penunjang: string | null;
  faktor_penghambat: string | null;
  bukti_pendukung?: string | null;
  keterangan_bukti_pendukung?: string | null;
  jenis_realisasi: string;
}

export interface RenjaIndividuPenetapanIndikator {
  id: number;
  kode_indikator: string;
  indikator: string;
  targets: RenjaIndividuPenetapanTarget[];
}

export interface RenjaIndividuPenetapanItem {
  id: number;
  kode_pk: string;
  level_pk: number;
  pegawai_id: string;
  nama_pegawai: string;
  kode_program: string;
  nama_program: string;
  kode_pagu_program?: string;
  pagu_program?: number;
  indikator_programs?: RenjaIndividuPenetapanIndikator[];
  kode_kegiatan?: string;
  nama_kegiatan?: string;
  kode_pagu_kegiatan?: string;
  pagu_kegiatan?: number;
  indikator_kegiatans?: RenjaIndividuPenetapanIndikator[];
  kode_subkegiatan?: string;
  nama_subkegiatan?: string;
  kode_pagu_subkegiatan?: string;
  pagu_subkegiatan?: number;
  indikator_subkegiatans?: RenjaIndividuPenetapanIndikator[];
}

export interface RenjaIndividuPenetapanResponse {
  pegawai_id: string;
  nama: string;
  kode_opd: string;
  tahun_aktif: number;
  bulan: number;
  level_pegawai?: string;
  renjas: RenjaIndividuPenetapanItem[];
}


export interface RenjaPaguTarget {
  targetRealisasiId: number | null;
  renjaId: string;
  renja: string;
  kodeRenja: string;
  jenisRenja: string;
  nip: string;
  idIndikator: string;
  indikator: string;
  pagu: number;
  targetId: string;
  realisasi: number;
  satuan: string;
  tahun: string;
  jenisRealisasi: JenisRealisasiValue;
  capaian?: string;
  keteranganCapaian?: string;
}

export interface RenjaPaguBatchRequest {
  targetRealisasiId: number | null;
  kodeRenja: string;
  jenisRenja: string;
  nip: string;
  idIndikator: string;
  indikator: string;
  pagu: number;
  realisasi: number;
  satuan: string;
  tahun: string;
  bulan?: string;
  jenisRealisasi: string;
}

export interface RenjaTargetOpdResponse {
  id: number | null;
  jenisRenjaId: string;
  jenisRenjaTarget: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  kodeOpd: string;
  kodeRenja: string;
  status: string;
  createdBy: string;
  createdDate: string;
  lastModifiedDate: string;
  lastModifiedBy: string;
  version: number;
  capaian: string;
  keteranganCapaian: string;
}

export interface RenjaTargetOpdRequest {
  targetRealisasiId: number | null;
  jenisRenjaId: string;
  jenisRenja: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: string;
  kodeOpd: string;
  kodeRenja: string;
}

export interface RenjaPaguOpdResponse {
  id: number | null;
  jenisRenjaId: string;
  jenisRenjaPagu: "PROGRAM" | "KEGIATAN" | "SUB_KEGIATAN";
  pagu: number;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  kodeOpd: string;
  kodeRenja: string;
  status: "CHECKED" | "UNCHECKED";
  createdBy: string;
  createdDate: string;
  lastModifiedDate: string;
  lastModifiedBy: string;
  version: number;
  capaian: string;
  keteranganCapaian: string;
}

export interface RenjaPaguOpdBatchRequest {
  targetRealisasiId: number | null;
  jenisRenjaId: string;
  jenisRenja: string;
  pagu: number;
  realisasi: number;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: string;
  kodeOpd: string;
  kodeRenja: string;
}

// ===== Renja OPD - Penetapan (from renja-service on port 9001) =====
export interface RenjaPenetapanTarget {
  id: number;
  kode_target: string;
  tahun: number;
  bulan: number | null;
  target: number;
  realisasi: number | null;
  satuan: string;
  capaian: number | null;
  keterangan_capaian: string | null;
  faktor_penunjang?: string | null;
  faktor_penghambat?: string | null;
  bukti_pendukung?: string | null;
}

export interface RenjaPenetapanIndikator {
  id: number;
  kode_indikator: string;
  indikator: string;
  targets: RenjaPenetapanTarget[];
}

export interface RenjaPenetapanProgram {
  id: number;
  kode_program: string;
  program: string;
  is_locked: boolean;
  indikators: RenjaPenetapanIndikator[];
  pagu_anggaran: RenjaPaguAnggaran[];
}

export interface RenjaPenetapanKegiatan {
  id: number;
  kode_kegiatan: string;
  kegiatan: string;
  is_locked: boolean;
  indikators: RenjaPenetapanIndikator[];
  pagu_anggaran: RenjaPaguAnggaran[];
}

export interface RenjaPenetapanSubkegiatan {
  id: number;
  kode_subkegiatan: string;
  subkegiatan: string;
  is_locked: boolean;
  indikators: RenjaPenetapanIndikator[];
  pagu_anggaran: RenjaPaguAnggaran[];
}

export interface RenjaPenetapanResponse {
  kode_opd: string;
  tahun: number;
  bulan: number;
  programs: RenjaPenetapanProgram[];
  kegiatans: RenjaPenetapanKegiatan[];
  subkegiatans: RenjaPenetapanSubkegiatan[];
}

export interface TujuanPemdaPenetapanTarget {
  kode_target: string;
  satuan: string;
  target: number;
  realisasi: number;
  realisasi_bulanan?: number | null;
  capaian: number;
  keterangan_capaian: string;
  jenis_realisasi?: JenisRealisasiValue;
  faktor_penunjang: string;
  faktor_penghambat: string;
  bukti_pendukung: string;
  keterangan_bukti_pendukung: string;
  keterangan?: string | null;
}

export interface TujuanPemdaPenetapanIndikator {
  kode_indikator: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  definisi_operasional: string;
  targets: TujuanPemdaPenetapanTarget[];
}

export interface TujuanPemdaPenetapanItem {
  id: number;
  visi: string;
  misi: string;
  targetRealisasiId: number | null;
  renjaId: string;
  renja: string;
  kodeRenja: string;
  jenisRenja: string;
  nip: string;
  idIndikator: string;
  indikator: string;
  pagu: number;
  targetId: string;
  realisasi: number;
  satuan: string;
  tahun: string;
  jenisRealisasi: JenisRealisasiValue;
  capaian?: string;
  keteranganCapaian?: string;
}

export interface RenjaPaguBatchRequest {
  targetRealisasiId: number | null;
  kodeRenja: string;
  jenisRenja: string;
  nip: string;
  idIndikator: string;
  indikator: string;
  pagu: number;
  realisasi: number;
  satuan: string;
  tahun: string;
  bulan?: string;
  jenisRealisasi: string;
}

export interface RenjaTargetOpdResponse {
  id: number | null;
  jenisRenjaId: string;
  jenisRenjaTarget: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  kodeOpd: string;
  kodeRenja: string;
  status: string;
  createdBy: string;
  createdDate: string;
  lastModifiedDate: string;
  lastModifiedBy: string;
  version: number;
  capaian: string;
  keteranganCapaian: string;
}

export interface RenjaTargetOpdRequest {
  targetRealisasiId: number | null;
  jenisRenjaId: string;
  jenisRenja: string;
  indikatorId: string;
  indikator: string;
  targetId: string;
  target: string;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: string;
  kodeOpd: string;
  kodeRenja: string;
}

export interface RenjaPaguOpdResponse {
  id: number | null;
  jenisRenjaId: string;
  jenisRenjaPagu: "PROGRAM" | "KEGIATAN" | "SUB_KEGIATAN";
  pagu: number;
  realisasi: number | null;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: JenisRealisasiValue;
  kodeOpd: string;
  kodeRenja: string;
  status: "CHECKED" | "UNCHECKED";
  createdBy: string;
  createdDate: string;
  lastModifiedDate: string;
  lastModifiedBy: string;
  version: number;
  capaian: string;
  keteranganCapaian: string;
}

export interface RenjaPaguOpdBatchRequest {
  targetRealisasiId: number | null;
  jenisRenjaId: string;
  jenisRenja: string;
  pagu: number;
  realisasi: number;
  satuan: string;
  tahun: string;
  bulan: string;
  jenisRealisasi: string;
  kodeOpd: string;
  kodeRenja: string;
}

// ===== Renja OPD - Penetapan (from renja-service on port 9001) =====
export interface RenjaPenetapanTarget {
  id: number;
  kode_target: string;
  tahun: number;
  bulan: number | null;
  target: number;
  realisasi: number | null;
  satuan: string;
  capaian: number | null;
  keterangan_capaian: string | null;
  faktor_penunjang?: string | null;
  faktor_penghambat?: string | null;
}

export interface RenjaPenetapanIndikator {
  id: number;
  kode_indikator: string;
  indikator: string;
  targets: RenjaPenetapanTarget[];
}

export interface RenjaPenetapanProgram {
  id: number;
  kode_program: string;
  program: string;
  is_locked: boolean;
  indikators: RenjaPenetapanIndikator[];
  pagu_anggaran: RenjaPaguAnggaran[];
}

export interface RenjaPenetapanKegiatan {
  id: number;
  kode_kegiatan: string;
  kegiatan: string;
  is_locked: boolean;
  indikators: RenjaPenetapanIndikator[];
  pagu_anggaran: RenjaPaguAnggaran[];
}

export interface RenjaPenetapanSubkegiatan {
  id: number;
  kode_subkegiatan: string;
  subkegiatan: string;
  is_locked: boolean;
  indikators: RenjaPenetapanIndikator[];
  pagu_anggaran: RenjaPaguAnggaran[];
}

export interface RenjaPenetapanResponse {
  kode_opd: string;
  tahun: number;
  bulan: number;
  programs: RenjaPenetapanProgram[];
  kegiatans: RenjaPenetapanKegiatan[];
  subkegiatans: RenjaPenetapanSubkegiatan[];
}

export interface TujuanPemdaPenetapanTarget {
  kode_target: string;
  satuan: string;
  target: number;
  realisasi: number;
  capaian: number;
  keterangan_capaian: string;
  faktor_penunjang: string;
  faktor_penghambat: string;
  bukti_pendukung: string;
  keterangan_bukti_pendukung: string;
  keterangan?: string | null;
}

export interface TujuanPemdaPenetapanIndikator {
  kode_indikator: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  definisi_operasional: string;
  targets: TujuanPemdaPenetapanTarget[];
}

export interface TujuanPemdaPenetapanItem {
  id: number;
  visi: string;
  misi: string;
  kode_tujuan_pemda: string;
  tujuan_pemda: string;
  indikators: TujuanPemdaPenetapanIndikator[];
}

export interface TujuanPemdaPenetapanResponse {
  tahun: number;
  bulan: number;
  tujuanPemdas: TujuanPemdaPenetapanItem[];
}

export interface SasaranPemdaPenetapanTarget {
  kode_target: string;
  satuan: string;
  target: number;
  realisasi: number;
  capaian: number;
  keterangan_capaian: string;
  jenis_realisasi?: JenisRealisasiValue;
  faktor_penunjang: string;
  faktor_penghambat: string;
  bukti_pendukung: string;
  keterangan_bukti_pendukung: string;
  keterangan?: string | null;
}

export interface SasaranPemdaPenetapanIndikator {
  kode_indikator: string;
  indikator: string;
  rumus_perhitungan: string;
  sumber_data: string;
  definisi_operasional: string;
  targets: SasaranPemdaPenetapanTarget[];
}

export interface SasaranPemdaPenetapanItem {
  id: number;
  kode_sasaran_pemda: string;
  sasaran_pemda: string;
  indikators: SasaranPemdaPenetapanIndikator[];
}

export interface SasaranPemdaPenetapanResponse {
  tahun_aktif: number;
  bulan: number;
  data: SasaranPemdaPenetapanItem[];
}

export interface RenjaPaguAnggaran {
  id: number;
  kode_pagu: string;
  pagu: number;
  jenis_pagu: string;
  realisasi?: number | null;
  capaian?: number | null;
  keterangan_capaian?: string | null;
}
