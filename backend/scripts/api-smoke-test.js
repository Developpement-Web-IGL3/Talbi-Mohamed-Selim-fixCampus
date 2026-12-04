const baseUrl = process.env.API_BASE_URL || 'http://127.0.0.1:5000';
const suffix = Date.now();
const ids = { users: [], tickets: [], rooms: [] };
let adminToken;
let passed = 0;

async function call(method, path, token, body, expected) {
  const response = await fetch(baseUrl + path, {
    method,
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'content-type': 'application/json' } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  if (response.status !== expected) {
    const detail = await response.text();
    throw new Error(`${method} ${path}: expected ${expected}, received ${response.status}: ${detail}`);
  }
  passed += 1;
  return response.status === 204 ? null : response.json();
}

async function login(email, password) {
  const result = await call('POST', '/api/auth/login', null, { email, password }, 200);
  return result.token;
}

async function cleanUp() {
  if (!adminToken) return;
  for (const id of ids.tickets) await call('DELETE', `/api/tickets/${id}`, adminToken, null, 204).catch(() => {});
  for (const id of ids.rooms) await call('DELETE', `/api/rooms/${id}`, adminToken, null, 204).catch(() => {});
  for (const id of ids.users) await call('DELETE', `/api/users/${id}`, adminToken, null, 204).catch(() => {});
}

try {
  await call('GET', '/api/health', null, null, 200);
  const swagger = await fetch(baseUrl + '/swagger/');
  if (!swagger.ok) throw new Error(`Swagger returned ${swagger.status}`);
  passed += 1;

  adminToken = await login('admin@fixit-campus.test', 'CampusDemo123!');
  const technicianToken = await login('technician@fixit-campus.test', 'CampusDemo123!');
  const userOne = await call('POST', '/api/auth/register', null, { name: 'Smoke Member One', email: `smoke-one-${suffix}@example.test`, password: 'SmokePass123!' }, 201);
  const userTwo = await call('POST', '/api/auth/register', null, { name: 'Smoke Member Two', email: `smoke-two-${suffix}@example.test`, password: 'SmokePass123!' }, 201);
  ids.users.push(userOne.user.id, userTwo.user.id);

  const ticket = await call('POST', '/api/tickets', userOne.token, { title: 'Smoke ticket', description: 'A temporary ticket used to check API behavior.', priority: 'medium' }, 201);
  ids.tickets.push(ticket.id);
  await call('GET', `/api/tickets/${ticket.id}`, userOne.token, null, 200);
  await call('GET', '/api/tickets', userTwo.token, null, 200);
  await call('GET', `/api/tickets/${ticket.id}`, userTwo.token, null, 403);
  await call('POST', '/api/tickets', userOne.token, { title: 'Invalid critical ticket', description: 'Too short', priority: 'critical' }, 400);
  await call('GET', '/api/users', userOne.token, null, 403);
  await call('GET', '/api/stats', userOne.token, null, 403);
  const updatedTicket = await call('PUT', `/api/tickets/${ticket.id}`, userOne.token, { title: 'Updated smoke ticket' }, 200);
  if (updatedTicket.title !== 'Updated smoke ticket') throw new Error('Ticket update did not persist.');

  const room = await call('POST', '/api/rooms', adminToken, { name: `Smoke Room ${suffix}`, building: 'Test Building', floor: 1, equipment_type: 'Test equipment' }, 201);
  ids.rooms.push(room.id);
  await call('GET', `/api/rooms/${room.id}`, userOne.token, null, 200);
  await call('PUT', `/api/rooms/${room.id}`, adminToken, { floor: 2 }, 200);
  const roomTicket = await call('POST', '/api/tickets', userOne.token, { title: 'Room smoke ticket', description: 'A temporary room ticket used to test room references.', priority: 'low', room_id: room.id }, 201);
  ids.tickets.push(roomTicket.id);
  const roomTickets = await call('GET', `/api/rooms/${room.id}/tickets`, userOne.token, null, 200);
  if (!roomTickets.some((item) => item.id === roomTicket.id)) throw new Error('Room ticket was not returned.');
  await call('DELETE', `/api/rooms/${room.id}`, adminToken, null, 409);

  await call('PATCH', `/api/tickets/${ticket.id}/assign`, technicianToken, { technician_id: 2 }, 200);
  await call('PATCH', `/api/tickets/${ticket.id}/status`, technicianToken, { status: 'in_progress' }, 200);
  await call('PATCH', `/api/tickets/${ticket.id}/status`, technicianToken, { status: 'resolved' }, 200);
  await call('PATCH', `/api/tickets/${ticket.id}/status`, technicianToken, { status: 'closed' }, 200);
  await call('PATCH', `/api/tickets/${ticket.id}/status`, technicianToken, { status: 'resolved' }, 400);
  const intervention = await call('POST', `/api/tickets/${ticket.id}/interventions`, technicianToken, { comment: 'Smoke test intervention' }, 201);
  await call('GET', `/api/tickets/${ticket.id}/interventions`, technicianToken, null, 200);
  await call('PUT', `/api/interventions/${intervention.id}`, technicianToken, { comment: 'Updated smoke test intervention' }, 200);
  await call('DELETE', `/api/interventions/${intervention.id}`, technicianToken, null, 204);

  await call('GET', '/api/rooms', userOne.token, null, 200);
  await call('GET', '/api/tickets', adminToken, null, 200);
  await call('GET', '/api/users', adminToken, null, 200);
  await call('GET', `/api/users/${userTwo.user.id}`, adminToken, null, 200);
  await call('PUT', `/api/users/${userTwo.user.id}`, adminToken, { role: 'technician' }, 200);
  const stats = await call('GET', '/api/stats', adminToken, null, 200);
  if (!stats.byStatus || !stats.byPriority || !Array.isArray(stats.byRoom)) throw new Error('Statistics response is incomplete.');
  await call('DELETE', `/api/tickets/${ticket.id}`, adminToken, null, 204);
  ids.tickets = ids.tickets.filter((id) => id !== ticket.id);
  await call('DELETE', `/api/tickets/${roomTicket.id}`, adminToken, null, 204);
  ids.tickets = ids.tickets.filter((id) => id !== roomTicket.id);
  await call('DELETE', `/api/rooms/${room.id}`, adminToken, null, 204);
  ids.rooms = ids.rooms.filter((id) => id !== room.id);
  await call('DELETE', `/api/users/${userOne.user.id}`, adminToken, null, 204);
  ids.users = ids.users.filter((id) => id !== userOne.user.id);
  await call('DELETE', `/api/users/${userTwo.user.id}`, adminToken, null, 204);
  ids.users = ids.users.filter((id) => id !== userTwo.user.id);
} catch (error) {
  console.error('API smoke test failed:', error.message);
  process.exitCode = 1;
} finally {
  await cleanUp();
}

if (process.exitCode !== 1) console.log(`API smoke test passed (${passed} checks).`);
