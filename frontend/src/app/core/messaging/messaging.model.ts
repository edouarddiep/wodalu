export interface Message {
  id: number;
  senderId: number;
  fromStaff: boolean;
  body: string;
  createdAt: string;
}

export interface ConversationSummary {
  memberId: number;
  memberDisplayName: string;
  memberAvatarUrl: string | null;
  lastMessage: string | null;
  lastMessageAt: string;
  unreadCount: number;
}
