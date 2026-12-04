import { TicketPriority, TicketStatus } from './ticket.types';

export interface Ticket {
  id: number;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  roomId: number | null;
  roomName: string | null;
  authorId: number;
  authorName: string;
  technicianId: number | null;
  technicianName: string | null;
}
