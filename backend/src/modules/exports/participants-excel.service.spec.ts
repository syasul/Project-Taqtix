import * as ExcelJS from 'exceljs';
import { ParticipantsExcelService } from './participants-excel.service';
import { splitPhoneParts } from './excel-export.helper';

describe('ParticipantsExcelService & Helper', () => {
  describe('splitPhoneParts', () => {
    it('memisahkan nomor +62 menjadi country_code 62 dan phone_number_only', () => {
      expect(splitPhoneParts('+6281234567890')).toEqual({
        fullPhone: '+6281234567890',
        countryCode: '62',
        phoneNumberOnly: '81234567890',
      });
    });

    it('memisahkan nomor 08xx menjadi country_code 62 dan phone_number_only tanpa 0', () => {
      expect(splitPhoneParts('0856-7890-1234')).toEqual({
        fullPhone: '+6285678901234',
        countryCode: '62',
        phoneNumberOnly: '85678901234',
      });
    });

    it('memisahkan nomor negara lain seperti +65', () => {
      expect(splitPhoneParts('+6581234567')).toEqual({
        fullPhone: '+6581234567',
        countryCode: '65',
        phoneNumberOnly: '81234567',
      });
    });
  });

  describe('exportParticipantsExcel', () => {
    it('menghasilkan file Excel .xlsx valid dengan 14 kolom lengkap termasuk harga pembelian per user', async () => {
      const mockPrisma: any = {
        organizerMember: { findFirst: jest.fn().mockResolvedValue(null) },
        organizer: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'org-1',
            name: 'Taqwa Media Group',
            userId: 'user-eo',
          }),
        },
        event: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'evt-1',
            title: 'Simfoni Sholawat Nusantara',
            slug: 'simfoni-sholawat',
            organizerId: 'org-1',
          }),
        },
        customFormField: {
          findMany: jest.fn().mockResolvedValue([
            { id: 'cf-dob', label: 'Tanggal Lahir', fieldType: 'date', order: 1 },
          ]),
        },
        order: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'ord-abc',
              totalAmount: 200000,
              discountAmount: 0,
              createdAt: new Date('2026-12-01T10:00:00Z'),
              buyer: {
                email: 'budi@example.com',
              },
              payment: {
                externalId: 'TAQTIX-ORD-ord-abc',
                paidAt: new Date('2026-12-01T10:05:00Z'),
                provider: 'doku',
              },
              partner: {
                name: 'Komunitas Jakarta',
                type: 'RESELLER',
              },
              orderItems: [
                {
                  id: 'oi-1',
                  qty: 1,
                  unitPrice: 190000,
                  internetFee: 10000,
                  facilities: null,
                  attendeeName: 'Budi Santoso',
                  attendeeEmail: 'budi@example.com',
                  attendeePhone: '+6281234567890',
                  ticketCategory: {
                    name: 'Couple VIP',
                    ticketPerPackage: 2,
                  },
                  customFieldAnswers: {
                    attendees: [
                      {
                        name: 'Budi Santoso',
                        email: 'budi@example.com',
                        phone: '+6281234567890',
                        gender: 'Laki-laki',
                        customAnswers: { 'cf-dob': '1998-05-12' },
                      },
                      {
                        name: 'Siti Aminah',
                        email: 'siti@example.com',
                        phone: '081987654321',
                        gender: 'Perempuan',
                        customAnswers: { 'cf-dob': '1999-08-20' },
                      },
                    ],
                  },
                  tickets: [
                    {
                      id: 'tkt-1',
                      attendeeName: 'Budi Santoso',
                      attendeeGender: 'Laki-laki',
                      status: 'CHECKED_IN',
                      isBlocked: false,
                    },
                    {
                      id: 'tkt-2',
                      attendeeName: 'Siti Aminah',
                      attendeeGender: 'Perempuan',
                      status: 'VALID',
                      isBlocked: false,
                    },
                  ],
                },
              ],
            },
          ]),
        },
      };

      const service = new ParticipantsExcelService(mockPrisma);
      const result = await service.exportParticipantsExcel('evt-1', 'user-eo');

      expect(result.filename).toMatch(/^data-pengunjung-simfoni-sholawat-.*\.xlsx$/);
      expect(result.contentType).toBe(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      expect(Buffer.isBuffer(result.buffer)).toBe(true);

      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(result.buffer as any);
      const sheet = wb.worksheets[0];

      const headerValues = sheet.getRow(1).values as any[];
      expect(headerValues.slice(1)).toEqual([
        'Nama Pengunjung',
        'Email Pengunjung',
        'Tanggal Lahir',
        'Jenis Kelamin',
        'No Faktur',
        'Tiket',
        'Booking ID',
        'Penjual',
        'Tanggal Transaksi',
        'Nomor Telepon',
        'participant_detail.phone_number_only',
        'participant_detail.country_code',
        'Harga Pembelian (Rp)',
        'Aksi',
      ]);

      const row1 = sheet.getRow(2).values as any[];
      expect(row1[1]).toBe('Budi Santoso');
      expect(row1[2]).toBe('budi@example.com');
      expect(row1[3]).toBe('12/05/1998');
      expect(row1[4]).toBe('Laki-laki');
      expect(row1[5]).toBe('TAQTIX-ORD-ord-abc');
      expect(row1[6]).toBe('Couple VIP');
      expect(row1[7]).toBe('tkt-1');
      expect(row1[8]).toBe('Komunitas Jakarta (RESELLER)');
      expect(row1[9]).toMatch(/01\/12\/2026 \d{2}:\d{2} WIB/);
      expect(row1[10]).toBe('+6281234567890');
      expect(row1[11]).toBe('81234567890');
      expect(row1[12]).toBe('62');
      expect(row1[13]).toBe(100000);
      expect(row1[14]).toBe('Sudah Check-In');

      const row2 = sheet.getRow(3).values as any[];
      expect(row2[1]).toBe('Siti Aminah');
      expect(row2[3]).toBe('20/08/1999');
      expect(row2[4]).toBe('Perempuan');
      expect(row2[7]).toBe('tkt-2');
      expect(row2[11]).toBe('81987654321');
      expect(row2[12]).toBe('62');
      expect(row2[13]).toBe(100000);
      expect(row2[14]).toBe('Tiket Valid (Belum Check-In)');
    });

    it('mendukung 1 email membeli >1 tiket dengan data peserta berbeda dan mengisolasi custom answers per tiket', async () => {
      const mockPrisma: any = {
        organizerMember: { findFirst: jest.fn().mockResolvedValue(null) },
        organizer: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'org-1',
            name: 'Taqwa Media Group',
            userId: 'user-eo',
          }),
        },
        event: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'evt-1',
            title: 'Event Multi Tiket',
            slug: 'event-multi',
            organizerId: 'org-1',
          }),
        },
        customFormField: {
          findMany: jest.fn().mockResolvedValue([
            { id: 'cf-dob', label: 'Tanggal Lahir', fieldType: 'date', order: 1 },
          ]),
        },
        order: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'ord-multi-1',
              totalAmount: 150000,
              discountAmount: 0,
              createdAt: new Date('2026-12-02T10:00:00Z'),
              buyer: { email: 'satuemail@example.com' },
              payment: {
                externalId: 'TAQTIX-ORD-multi-1',
                paidAt: new Date('2026-12-02T10:02:00Z'),
                provider: 'doku',
              },
              partner: null,
              orderItems: [
                {
                  id: 'oi-m1',
                  qty: 2,
                  unitPrice: 75000,
                  internetFee: 0,
                  facilities: null,
                  attendeeName: 'Peserta Satu',
                  attendeeEmail: 'satuemail@example.com',
                  attendeePhone: '+628111111111',
                  ticketCategory: { name: 'Reguler', ticketPerPackage: 1 },
                  customFieldAnswers: {
                    'cf-dob': '1995-01-15',
                    gender: 'Laki-laki',
                    attendees: [
                      {
                        name: 'Peserta Satu',
                        email: 'satuemail@example.com',
                        phone: '+628111111111',
                        gender: 'Laki-laki',
                        customAnswers: { 'cf-dob': '1995-01-15' },
                      },
                      {
                        name: 'Peserta Dua',
                        email: 'satuemail@example.com',
                        phone: '+628222222222',
                        gender: 'Perempuan',
                        customAnswers: {},
                      },
                    ],
                  },
                  tickets: [
                    {
                      id: 'tkt-m1',
                      attendeeName: 'Peserta Satu',
                      attendeeGender: 'Laki-laki',
                      status: 'VALID',
                      isBlocked: false,
                    },
                    {
                      id: 'tkt-m2',
                      attendeeName: 'Peserta Dua',
                      attendeeGender: 'Perempuan',
                      status: 'VALID',
                      isBlocked: false,
                    },
                  ],
                },
              ],
            },
          ]),
        },
      };

      const service = new ParticipantsExcelService(mockPrisma);
      const preview = await service.getParticipantsData('evt-1', 'user-eo');

      expect(preview.summary).toEqual({
        totalParticipants: 2,
        uniqueEmails: 1,
        totalRevenue: 150000,
      });

      expect(preview.rows[0].namaPengunjung).toBe('Peserta Satu');
      expect(preview.rows[0].emailPengunjung).toBe('satuemail@example.com');
      expect(preview.rows[0].tanggalLahir).toBe('15/01/1995');
      expect(preview.rows[0].phoneNumberOnly).toBe('8111111111');
      expect(preview.rows[0].hargaPembelian).toBe(75000);

      // Peserta 2 dengan email sama harus tetap terpisah & TIDAK mewarisi DOB peserta 1
      expect(preview.rows[1].namaPengunjung).toBe('Peserta Dua');
      expect(preview.rows[1].emailPengunjung).toBe('satuemail@example.com');
      expect(preview.rows[1].tanggalLahir).toBe('-');
      expect(preview.rows[1].jenisKelamin).toBe('Perempuan');
      expect(preview.rows[1].phoneNumberOnly).toBe('8222222222');
      expect(preview.rows[1].hargaPembelian).toBe(75000);
    });
  });
});
