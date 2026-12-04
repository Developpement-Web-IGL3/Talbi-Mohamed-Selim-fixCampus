export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export const PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'critical'];

export const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
  closed: 'Closed'
};
export const STATUSES = Object.keys(STATUS_LABELS) as TicketStatus[];

// The only transition the API accepts from each status.
export const NEXT_STATUS: Record<TicketStatus, TicketStatus | null> = {
  open: 'in_progress',
  in_progress: 'resolved',
  resolved: 'closed',
  closed: null
};

export interface TicketFilters {
  status?: TicketStatus;
  priority?: TicketPriority;
  roomId?: number;
  mine?: boolean;
}
