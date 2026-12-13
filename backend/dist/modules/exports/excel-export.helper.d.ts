export interface ParticipantExcelRow {
    namaPengunjung: string;
    emailPengunjung: string;
    tanggalLahir: string;
    jenisKelamin: string;
    noFaktur: string;
    tiket: string;
    bookingId: string;
    penjual: string;
    tanggalTransaksi: string;
    nomorTelepon: string;
    phoneNumberOnly: string;
    countryCode: string;
    hargaPembelian: number;
    aksi: string;
}
export declare function splitPhoneParts(rawPhone?: string | null): {
    fullPhone: string;
    countryCode: string;
    phoneNumberOnly: string;
};
export declare function formatWibDateTime(date: Date | string): string;
export declare function buildParticipantsWorkbookBuffer(rows: ParticipantExcelRow[], sheetTitle?: string): Promise<Buffer>;
export declare function buildTableWorkbookBuffer(sheetTitle: string, headers: string[], rows: (string | number | boolean | null | undefined)[][], currencyColumnNumbers?: number[]): Promise<Buffer>;
