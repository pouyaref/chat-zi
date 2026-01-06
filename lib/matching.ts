// سیستم matching برای پیدا کردن کاربران
interface WaitingUser {
  userId: string;
  socketId: string;
  joinedAt: Date;
}

class MatchingService {
  private waitingUsers: Map<string, WaitingUser> = new Map();
  private activePairs: Map<string, string> = new Map(); // userId -> partnerUserId

  addUser(userId: string, socketId: string): string | null {
    // حذف کاربر از لیست انتظار اگر قبلاً وجود داشته
    this.removeUser(userId);

    // پیدا کردن یک شریک
    const partner = this.findPartner(userId);

    if (partner) {
      // ایجاد جفت
      this.activePairs.set(userId, partner.userId);
      this.activePairs.set(partner.userId, userId);
      this.waitingUsers.delete(partner.userId);
      return partner.userId;
    }

    // اگر شریکی پیدا نشد، به لیست انتظار اضافه کن
    this.waitingUsers.set(userId, {
      userId,
      socketId,
      joinedAt: new Date(),
    });

    return null;
  }

  removeUser(userId: string): void {
    this.waitingUsers.delete(userId);
    const partnerId = this.activePairs.get(userId);
    if (partnerId) {
      this.activePairs.delete(userId);
      this.activePairs.delete(partnerId);
    }
  }

  getPartner(userId: string): string | null {
    return this.activePairs.get(userId) || null;
  }

  private findPartner(userId: string): WaitingUser | null {
    for (const [waitingUserId, waitingUser] of this.waitingUsers.entries()) {
      if (waitingUserId !== userId) {
        return waitingUser;
      }
    }
    return null;
  }

  isWaiting(userId: string): boolean {
    return this.waitingUsers.has(userId);
  }
}

export const matchingService = new MatchingService();

