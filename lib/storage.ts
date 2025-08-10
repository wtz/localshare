// 简单的内存存储系统，替代数据库
export interface Card {
  id: string;
  content?: string;
  type: 'text' | 'image' | 'file';
  fileName?: string;
  fileSize?: number;
  filePath?: string;
  fileType?: string;
  createdAt: Date | string;
  expiresAt: Date | string;
}

// API返回的卡片类型（日期为字符串）
export interface SerializedCard {
  id: string;
  content?: string;
  type: 'text' | 'image' | 'file';
  fileName?: string;
  fileSize?: number;
  filePath?: string;
  fileType?: string;
  createdAt: string;
  expiresAt: string;
}

// 内存存储
const cards = new Map<string, Card>();

// 开发环境下的持久化存储（避免热重载丢失数据）
const globalForCards = global as unknown as {
  cards: Map<string, Card> | undefined
}

const getCardsMap = () => {
  if (process.env.NODE_ENV !== 'production') {
    if (!globalForCards.cards) {
      globalForCards.cards = new Map<string, Card>();
    }
    return globalForCards.cards;
  }
  return cards;
}

// 生成唯一ID
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 创建卡片
export function createCard(data: Omit<Card, 'id' | 'createdAt' | 'expiresAt'>): Card {
  const id = generateId();
  const createdAt = new Date();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24); // 24小时后过期

  const card: Card = {
    id,
    createdAt,
    expiresAt,
    ...data
  };

  getCardsMap().set(id, card);
  return card;
}

// 获取所有有效卡片
export function getCards(): Card[] {
  const now = new Date();
  const validCards: Card[] = [];

  for (const [id, card] of getCardsMap().entries()) {
    const cardExpiresAt = typeof card.expiresAt === 'string' ? new Date(card.expiresAt) : card.expiresAt;
    if (cardExpiresAt > now) {
      validCards.push(card);
    } else {
      // 删除过期卡片
      getCardsMap().delete(id);
    }
  }

  return validCards.sort((a, b) => {
    const aDate = typeof a.createdAt === 'string' ? new Date(a.createdAt) : a.createdAt;
    const bDate = typeof b.createdAt === 'string' ? new Date(b.createdAt) : b.createdAt;
    return bDate.getTime() - aDate.getTime();
  });
}

// 删除卡片
export function deleteCard(id: string): boolean {
  return getCardsMap().delete(id);
}

// 获取单个卡片
export function getCard(id: string): Card | undefined {
  const card = getCardsMap().get(id);
  if (card) {
    const cardExpiresAt = typeof card.expiresAt === 'string' ? new Date(card.expiresAt) : card.expiresAt;
    if (cardExpiresAt > new Date()) {
      return card;
    }
    getCardsMap().delete(id); // 删除过期卡片
  }
  return undefined;
}

// 清理过期卡片
export function cleanupExpiredCards(): number {
  const now = new Date();
  let deletedCount = 0;

  for (const [id, card] of getCardsMap().entries()) {
    const cardExpiresAt = typeof card.expiresAt === 'string' ? new Date(card.expiresAt) : card.expiresAt;
    if (cardExpiresAt <= now) {
      getCardsMap().delete(id);
      deletedCount++;
    }
  }

  return deletedCount;
}

// 获取统计信息
export function getStats() {
  return {
    totalCards: getCardsMap().size,
    validCards: getCards().length
  };
}