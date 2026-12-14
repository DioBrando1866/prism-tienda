import { prisma } from '../lib/prisma.js';

export const TeamService = {
  getTeam() {
    return prisma.team.findMany({ orderBy: { id: 'asc' } });
  },
};
