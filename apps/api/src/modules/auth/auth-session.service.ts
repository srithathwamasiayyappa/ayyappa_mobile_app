import {
  Injectable,
  ForbiddenException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { TokenService } from '../../common/security/token.service';

export type CanonicalRole = 'DEVOTEE' | 'DHARMA_KARTHA';

export function normalizeRole(role?: string | null): CanonicalRole {
  const upper = (role || 'DEVOTEE').trim().toUpperCase();
  if (upper === 'DHARMA_KARTHA' || upper === 'DK') {
    return 'DHARMA_KARTHA';
  }
  return 'DEVOTEE';
}

export function toLegacyClientRole(role: CanonicalRole): 'CUSTOMER' | 'DHARMA_KARTHA' {
  return role === 'DHARMA_KARTHA' ? 'DHARMA_KARTHA' : 'CUSTOMER';
}

@Injectable()
export class AuthSessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
  ) {}

  async ensureRoleRecord(code: CanonicalRole) {
    const existing = await this.prisma.role.findUnique({ where: { code } });
    if (existing) return existing;
    return this.prisma.role.create({
      data: {
        code,
        name: code === 'DHARMA_KARTHA' ? 'Dharma Kartha' : 'Devotee',
        description:
          code === 'DHARMA_KARTHA'
            ? 'Temple founder / administrator role'
            : 'Default devotee role',
      },
    });
  }

  async grantRole(userId: number, code: CanonicalRole): Promise<void> {
    const role = await this.ensureRoleRecord(code);
    await this.prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId,
          roleId: role.id,
        },
      },
      update: {},
      create: {
        userId,
        roleId: role.id,
      },
    });
  }

  async resolveUserEntitlements(userId: number): Promise<{
    roles: CanonicalRole[];
    dharmaKarthaStatus: string;
  }> {
    const user = await this.prisma.appUser.findUnique({
      where: { id: userId },
      include: {
        userRoles: { include: { role: true } },
        templeMemberships: { select: { id: true } },
      },
    });

    if (!user || user.isDeleted || user.isSuspended) {
      throw new UnauthorizedException('User account is inactive or suspended.');
    }

    const roleSet = new Set<CanonicalRole>(['DEVOTEE']);
    for (const ur of user.userRoles || []) {
      if (ur.role?.code === 'DHARMA_KARTHA') {
        roleSet.add('DHARMA_KARTHA');
      }
      if (ur.role?.code === 'DEVOTEE') {
        roleSet.add('DEVOTEE');
      }
    }

    if (user.addressLine?.startsWith('DK_META:')) {
      roleSet.add('DHARMA_KARTHA');
    }
    if ((user.templeMemberships || []).length > 0) {
      roleSet.add('DHARMA_KARTHA');
    }
    if (user.dharmaKarthaStatus && user.dharmaKarthaStatus !== 'NONE') {
      roleSet.add('DHARMA_KARTHA');
    }

    return {
      roles: Array.from(roleSet),
      dharmaKarthaStatus: user.dharmaKarthaStatus || 'NONE',
    };
  }

  async issueSessionForUser(
    user: { id: number },
    requestedRole?: string | null,
    meta?: { deviceName?: string; platform?: string; familyId?: string },
  ) {
    const { roles, dharmaKarthaStatus } = await this.resolveUserEntitlements(user.id);
    const canonicalRequested = normalizeRole(requestedRole);

    if (canonicalRequested === 'DHARMA_KARTHA' && !roles.includes('DHARMA_KARTHA')) {
      throw new ForbiddenException(
        'This account is not registered as a Dharma Kartha. Please register your temple founder profile first.',
      );
    }

    const canonicalActiveRole: CanonicalRole =
      requestedRole && roles.includes(canonicalRequested)
        ? canonicalRequested
        : 'DEVOTEE';

    const tokens = await this.tokenService.issueUserSession(user.id, roles, meta);

    return {
      ...tokens,
      roles,
      activeRole: toLegacyClientRole(canonicalActiveRole),
      canonicalActiveRole,
      dharmaKarthaStatus,
    };
  }

  async refreshUserSession(refreshToken: string) {
    if (!refreshToken || !refreshToken.trim()) {
      throw new BadRequestException('Refresh token is required.');
    }
    return this.tokenService.rotateUserRefreshToken(refreshToken.trim(), async (userId) => {
      const { roles } = await this.resolveUserEntitlements(userId);
      return roles;
    });
  }

  async switchActiveRole(
    userId: number,
    currentSessionId: string,
    targetRole: string,
  ) {
    const canonicalTarget = normalizeRole(targetRole);
    const { roles, dharmaKarthaStatus } = await this.resolveUserEntitlements(userId);

    if (!roles.includes(canonicalTarget)) {
      throw new ForbiddenException(`User does not hold role ${canonicalTarget}.`);
    }

    if (currentSessionId) {
      await this.tokenService.revokeUserSession(currentSessionId);
    }
    const tokens = await this.tokenService.issueUserSession(userId, roles);

    return {
      ...tokens,
      roles,
      activeRole: toLegacyClientRole(canonicalTarget),
      canonicalActiveRole: canonicalTarget,
      dharmaKarthaStatus,
    };
  }

  async upsertSocialAccount(
    userId: number,
    provider: 'GOOGLE' | 'APPLE' | 'FIREBASE_PHONE',
    providerSubject: string,
    email?: string | null,
  ): Promise<void> {
    await this.prisma.socialAuthAccount.upsert({
      where: {
        provider_providerSubject: {
          provider,
          providerSubject,
        },
      },
      update: {
        userId,
        lastLoginAt: new Date(),
        ...(email ? { verifiedEmail: email } : {}),
      },
      create: {
        userId,
        provider,
        providerSubject,
        verifiedEmail: email || null,
      },
    });
  }

  async findUserBySocialAccount(
    provider: 'GOOGLE' | 'APPLE' | 'FIREBASE_PHONE',
    providerSubject: string,
  ) {
    const link = await this.prisma.socialAuthAccount.findUnique({
      where: {
        provider_providerSubject: {
          provider,
          providerSubject,
        },
      },
      include: { user: true },
    });
    return link?.user || null;
  }

  async logoutSession(sessionId?: string): Promise<void> {
    if (sessionId) {
      await this.tokenService.revokeUserSession(sessionId);
    }
  }

  async logoutAllSessions(userId: number): Promise<void> {
    await this.tokenService.revokeAllUserSessions(userId);
  }
}
