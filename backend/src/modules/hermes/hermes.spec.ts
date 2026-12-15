import { ExecutionContext, ForbiddenException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HermesReadOnlyGuard } from './hermes-auth.guard';
import { HermesService } from './hermes.service';

describe('Hermes Integration Module (Read-Only)', () => {
  describe('HermesReadOnlyGuard', () => {
    const createContext = (method: string, headers: Record<string, string>) =>
      ({
        switchToHttp: () => ({
          getRequest: () => ({
            method,
            headers,
          }),
        }),
      }) as unknown as ExecutionContext;

    const mockConfig = (key?: string) =>
      ({
        get: jest.fn().mockReturnValue(key),
      }) as unknown as ConfigService;

    it('menolak method selain GET/HEAD dengan ForbiddenException', () => {
      const guard = new HermesReadOnlyGuard(mockConfig('secret-key-123'));
      expect(() =>
        guard.canActivate(
          createContext('POST', { 'x-hermes-api-key': 'secret-key-123' }),
        ),
      ).toThrow(ForbiddenException);
    });

    it('menolak jika HERMES_API_KEY belum dikonfigurasi pada server', () => {
      const prev = process.env.HERMES_API_KEY;
      delete process.env.HERMES_API_KEY;
      try {
        const guard = new HermesReadOnlyGuard(mockConfig(''));
        expect(() =>
          guard.canActivate(
            createContext('GET', { 'x-hermes-api-key': 'anything' }),
          ),
        ).toThrow(ServiceUnavailableException);
      } finally {
        if (prev !== undefined) process.env.HERMES_API_KEY = prev;
      }
    });

    it('menolak jika header X-Hermes-Api-Key tidak cocok atau kosong', () => {
      const guard = new HermesReadOnlyGuard(mockConfig('valid-key-1,valid-key-2'));
      expect(() =>
        guard.canActivate(createContext('GET', {})),
      ).toThrow(UnauthorizedException);
      expect(() =>
        guard.canActivate(createContext('GET', { 'x-hermes-api-key': 'wrong' })),
      ).toThrow(UnauthorizedException);
    });

    it('mengizinkan GET dengan X-Hermes-Api-Key atau Authorization Bearer yang valid', () => {
      const guard = new HermesReadOnlyGuard(mockConfig('valid-key-1,valid-key-2'));
      expect(
        guard.canActivate(
          createContext('GET', { 'x-hermes-api-key': 'valid-key-1' }),
        ),
      ).toBe(true);
      expect(
        guard.canActivate(
          createContext('GET', { authorization: 'Bearer valid-key-2' }),
        ),
      ).toBe(true);
    });
  });

  describe('HermesService', () => {
    it('mengagregasi getEventSales dan memvalidasi masking rekening EO serta lookup tanpa raw QR', async () => {
      const mockPrisma: any = {
        order: {
          findMany: jest.fn().mockResolvedValue([
            {
              eventId: 'evt-1',
              totalAmount: 100000,
              internetFee: 5000,
              discountAmount: 0,
              createdAt: new Date('2026-12-10T05:00:00Z'),
              event: { id: 'evt-1', title: 'Konser Taqwa', slug: 'konser-taqwa', status: 'PUBLISHED' },
              orderItems: [{ qty: 2 }],
            },
          ]),
        },
        cashTransaction: {
          aggregate: jest.fn().mockResolvedValue({
            _sum: { amount: 50000 },
            _count: { _all: 1 },
          }),
        },
        organizer: {
          count: jest.fn().mockResolvedValue(1),
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'org-1',
              name: 'Taqwa Media Group',
              slug: 'taqwa-media-group',
              status: 'active',
              plan: 'pro',
              segment: 'event_ip_owner',
              contactEmail: 'eo@taqtix.id',
              approvedAt: new Date('2026-10-01T00:00:00Z'),
              createdAt: new Date('2026-10-01T00:00:00Z'),
              bankName: 'MANDIRI',
              bankAccountNumber: '1440000009693',
              events: [
                {
                  id: 'evt-1',
                  status: 'PUBLISHED',
                  orders: [{ totalAmount: 100000 }],
                },
              ],
              settlements: [{ status: 'paid', netAmount: 95000 }],
            },
          ]),
        },
        ticket: {
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'tkt-1',
              status: 'VALID',
              isBlocked: false,
              wristbandCode: 'WB123',
              attendeeName: 'Budi',
              attendeeGender: 'Laki-laki',
              checkedInAt: null,
              qrPayload: 'SENSITIVE_JWT_TOKEN',
              event: { id: 'evt-1', title: 'Konser Taqwa', slug: 'konser-taqwa' },
              orderItem: {
                attendeeName: 'Budi',
                ticketCategory: { name: 'VIP' },
                order: {
                  id: 'ord-1',
                  status: 'PAID',
                  payment: { externalId: 'TAQTIX-ORD-ord-1', status: 'SUCCESS', paidAt: null },
                },
              },
            },
          ]),
        },
      };

      const service = new HermesService(mockPrisma);

      const sales = await service.getEventSales({
        from: '2026-12-01',
        to: '2026-12-31',
        groupBy: 'event',
      });
      expect(sales.totals.totalTicketsSold).toBe(2);
      expect(sales.totals.onlineGrossRevenue).toBe(100000);
      expect(sales.totals.cashPosRevenue).toBe(50000);
      expect(sales.totals.combinedGrossRevenue).toBe(150000);
      expect(sales.breakdown[0].label).toBe('Konser Taqwa');

      const orgs = await service.getOrganizers({ page: 1, limit: 10 });
      expect(orgs.data[0].bankSummary.maskedAccountNumber).toBe('*********9693');

      const tickets = await service.lookupTickets('tkt-1');
      expect(tickets[0]).not.toHaveProperty('qrPayload');
      expect(tickets[0].invoiceNumber).toBe('TAQTIX-ORD-ord-1');
    });
  });
});
