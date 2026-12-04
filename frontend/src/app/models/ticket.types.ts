export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface TicketFilters {
  status?: TicketStatus;
  priority?: TicketPriority;
  roomId?: number;
  mine?: boolean;
}