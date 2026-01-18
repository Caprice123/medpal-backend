// Mock Prisma Client
jest.mock('./config/database', () => ({
  __esModule: true,
  default: {
    skripsi_sets: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    skripsi_tabs: {
      create: jest.fn(),
      createMany: jest.fn(),
      update: jest.fn(),
    },
    skripsi_messages: {
      create: jest.fn(),
    },
  },
}))

// Global test timeout
jest.setTimeout(10000)
