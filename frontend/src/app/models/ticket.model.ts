import { TicketPriority, TicketStatus } from './ticket.types';

export interface Ticket {
  id: number;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  roomId: number | null;
  createdAt: string;
  authorId: number;
  technicianId: number | null;
}