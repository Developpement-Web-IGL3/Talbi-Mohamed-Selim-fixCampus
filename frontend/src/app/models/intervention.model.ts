export interface Intervention {
  id: number;
  ticketId: number | null;
  technicianId: number;
  occurredAt: string;
  comment: string;
}