-- Extra demo data, loaded after init.sql on a fresh database (see docker-compose.yml).
-- To add it to an existing database (PowerShell):
--   Get-Content backend/db/mock-data.sql | docker compose exec -T db psql -U fixit -d fixitcampus
-- Users and rooms are skipped if they already exist; running it twice duplicates the tickets.
-- Every mock account uses the demo password "CampusDemo123!".

INSERT INTO users (name, email, password_hash, role)
SELECT name, email, '$2b$10$VtzQl/dQrE92HZNqG/1uXOIBPKxOmf4a6XWWiXwdxcCVEZndzZee2', role
FROM (VALUES
    ('Karim Jlassi', 'karim.jlassi@fixit-campus.test', 'technician'),
    ('Sonia Mabrouk', 'sonia.mabrouk@fixit-campus.test', 'technician'),
    ('Walid Hamdi', 'walid.hamdi@fixit-campus.test', 'technician'),
    ('Yassine Ben Salah', 'yassine.bensalah@fixit-campus.test', 'member'),
    ('Amira Trabelsi', 'amira.trabelsi@fixit-campus.test', 'member'),
    ('Mehdi Gharbi', 'mehdi.gharbi@fixit-campus.test', 'member'),
    ('Ines Khelifi', 'ines.khelifi@fixit-campus.test', 'member'),
    ('Omar Chaabane', 'omar.chaabane@fixit-campus.test', 'member'),
    ('Rania Ayari', 'rania.ayari@fixit-campus.test', 'member'),
    ('Firas Mansouri', 'firas.mansouri@fixit-campus.test', 'member'),
    ('Salma Dridi', 'salma.dridi@fixit-campus.test', 'member')
) AS mock(name, email, role)
ON CONFLICT (email) DO NOTHING;

INSERT INTO rooms (name, building, floor, equipment_type) VALUES
    ('Amphitheater A', 'Main Building', 0, 'Lecture hall'),
    ('Room 203', 'Main Building', 2, 'Classroom'),
    ('Room 204', 'Main Building', 2, 'Classroom'),
    ('Computer Lab 1', 'Engineering Building', 1, 'Computer lab'),
    ('Computer Lab 2', 'Engineering Building', 1, 'Computer lab'),
    ('Electronics Lab', 'Engineering Building', 2, 'Laboratory'),
    ('Chemistry Lab', 'Science Building', 1, 'Laboratory'),
    ('Reading Room', 'Library', 1, 'Study space'),
    ('Cafeteria', 'Student Center', 0, 'Kitchen equipment'),
    ('Meeting Room', 'Administration', 1, 'Meeting room'),
    ('Locker Room', 'Sports Center', 0, 'Sanitary facilities')
ON CONFLICT (name, building) DO NOTHING;

-- Open tickets have no technician; in_progress, resolved and closed ones do.
INSERT INTO tickets (title, description, priority, status, room_id, author_id, technician_id, created_at)
SELECT mock.title, mock.description, mock.priority, mock.status, rooms.id, author.id, tech.id,
       NOW() - mock.age::interval
FROM (VALUES
    ('Microphone crackles', 'The wireless microphone cuts out and crackles during lectures.', 'medium', 'open', 'Amphitheater A', 'Main Building', 'yassine.bensalah@fixit-campus.test', NULL, '2 hours'),
    ('Seats broken in row F', 'Three folding seats in row F no longer stay down.', 'low', 'open', 'Amphitheater A', 'Main Building', 'amira.trabelsi@fixit-campus.test', NULL, '1 day'),
    ('Exam projector overheats', 'The projector shuts down after about twenty minutes and smells of burning plastic.', 'critical', 'in_progress', 'Amphitheater A', 'Main Building', 'member@fixit-campus.test', 'karim.jlassi@fixit-campus.test', '3 days'),
    ('Whiteboard marker tray missing', 'The tray under the whiteboard fell off.', 'low', 'resolved', 'Room 203', 'Main Building', 'mehdi.gharbi@fixit-campus.test', 'walid.hamdi@fixit-campus.test', '12 days'),
    ('Window will not close', 'The left window is stuck open and rain comes in.', 'high', 'open', 'Room 203', 'Main Building', 'ines.khelifi@fixit-campus.test', NULL, '5 hours'),
    ('Heater makes loud noise', 'The heater bangs every few minutes during class.', 'medium', 'in_progress', 'Room 204', 'Main Building', 'omar.chaabane@fixit-campus.test', 'sonia.mabrouk@fixit-campus.test', '2 days'),
    ('Door handle loose', 'The door handle turns without opening the latch.', 'medium', 'closed', 'Room 204', 'Main Building', 'rania.ayari@fixit-campus.test', 'walid.hamdi@fixit-campus.test', '25 days'),
    ('Five PCs will not boot', 'Workstations 3, 7, 8, 12 and 15 stop at a black screen after the BIOS logo.', 'critical', 'open', 'Computer Lab 1', 'Engineering Building', 'firas.mansouri@fixit-campus.test', NULL, '40 minutes'),
    ('Network is very slow', 'Pages take more than a minute to load on every machine in the lab.', 'high', 'in_progress', 'Computer Lab 1', 'Engineering Building', 'salma.dridi@fixit-campus.test', 'karim.jlassi@fixit-campus.test', '1 day'),
    ('Keyboard keys missing', 'Workstation 4 is missing the E and R keys.', 'low', 'resolved', 'Computer Lab 1', 'Engineering Building', 'yassine.bensalah@fixit-campus.test', 'karim.jlassi@fixit-campus.test', '9 days'),
    ('Printer paper jam', 'The shared printer jams on every second page.', 'medium', 'open', 'Computer Lab 2', 'Engineering Building', 'amira.trabelsi@fixit-campus.test', NULL, '3 hours'),
    ('Software licence expired', 'MATLAB says the licence expired on all machines.', 'high', 'resolved', 'Computer Lab 2', 'Engineering Building', 'mehdi.gharbi@fixit-campus.test', 'sonia.mabrouk@fixit-campus.test', '6 days'),
    ('Monitor flickers', 'The monitor on workstation 9 flickers green.', 'low', 'closed', 'Computer Lab 2', 'Engineering Building', 'ines.khelifi@fixit-campus.test', 'karim.jlassi@fixit-campus.test', '30 days'),
    ('Oscilloscope gives wrong readings', 'Bench 2 oscilloscope shows a constant offset on channel 1.', 'medium', 'open', 'Electronics Lab', 'Engineering Building', 'omar.chaabane@fixit-campus.test', NULL, '2 days'),
    ('Soldering station sparks', 'The soldering iron on bench 5 sparks when switched on; it has been unplugged.', 'critical', 'in_progress', 'Electronics Lab', 'Engineering Building', 'rania.ayari@fixit-campus.test', 'walid.hamdi@fixit-campus.test', '20 hours'),
    ('Fume hood fan stopped', 'The extraction fan in fume hood 2 no longer runs, so experiments are on hold.', 'critical', 'resolved', 'Chemistry Lab', 'Science Building', 'firas.mansouri@fixit-campus.test', 'sonia.mabrouk@fixit-campus.test', '8 days'),
    ('Eyewash station leaking', 'The eyewash station drips constantly onto the floor.', 'high', 'open', 'Chemistry Lab', 'Science Building', 'salma.dridi@fixit-campus.test', NULL, '6 hours'),
    ('Lab fridge too warm', 'The sample fridge shows 12°C instead of 4°C.', 'high', 'in_progress', 'Chemistry Lab', 'Science Building', 'member@fixit-campus.test', 'sonia.mabrouk@fixit-campus.test', '1 day'),
    ('Desk lamps not working', 'Half of the desk lamps on the left side are off.', 'low', 'open', 'Reading Room', 'Library', 'yassine.bensalah@fixit-campus.test', NULL, '4 days'),
    ('Wi-Fi drops near the windows', 'The connection drops every few minutes at the window tables.', 'medium', 'resolved', 'Reading Room', 'Library', 'amira.trabelsi@fixit-campus.test', 'karim.jlassi@fixit-campus.test', '15 days'),
    ('Coffee machine leaking', 'Water pools under the coffee machine all day.', 'medium', 'in_progress', 'Cafeteria', 'Student Center', 'mehdi.gharbi@fixit-campus.test', 'walid.hamdi@fixit-campus.test', '3 days'),
    ('Microwave does not heat', 'The second microwave runs but food stays cold.', 'low', 'closed', 'Cafeteria', 'Student Center', 'ines.khelifi@fixit-campus.test', 'walid.hamdi@fixit-campus.test', '40 days'),
    ('Video call screen has no sound', 'The meeting room screen shows video but plays no audio.', 'medium', 'open', 'Meeting Room', 'Administration', 'technician@fixit-campus.test', NULL, '1 day'),
    ('Shower has no hot water', 'All showers in the locker room run cold.', 'high', 'open', 'Locker Room', 'Sports Center', 'omar.chaabane@fixit-campus.test', NULL, '7 hours'),
    ('Locker door broken', 'Locker 27 door came off its hinges.', 'low', 'resolved', 'Locker Room', 'Sports Center', 'rania.ayari@fixit-campus.test', 'walid.hamdi@fixit-campus.test', '10 days'),
    ('Basketball hoop loose', 'The north hoop shakes when someone hangs on it and could fall.', 'critical', 'open', 'Gym Court', 'Sports Center', 'firas.mansouri@fixit-campus.test', NULL, '1 hour'),
    ('Ceiling tile stained', 'A ceiling tile has a brown water stain that is getting bigger.', 'medium', 'open', 'Lab 201', 'Science Building', 'salma.dridi@fixit-campus.test', NULL, '2 days'),
    ('Projector remote missing', 'Nobody can find the projector remote.', 'low', 'closed', 'Room 102', 'Main Building', 'member@fixit-campus.test', 'technician@fixit-campus.test', '20 days')
) AS mock(title, description, priority, status, room_name, building, author_email, tech_email, age)
JOIN rooms ON rooms.name = mock.room_name AND rooms.building = mock.building
JOIN users AS author ON author.email = mock.author_email
LEFT JOIN users AS tech ON tech.email = mock.tech_email;

INSERT INTO interventions (ticket_id, technician_id, occurred_at, comment)
SELECT tickets.id, tech.id, NOW() - mock.age::interval, mock.comment
FROM (VALUES
    ('Exam projector overheats', 'karim.jlassi@fixit-campus.test', '2 days', 'Cleaned the air filter; the fan still sounds weak. Replacement fan ordered.'),
    ('Network is very slow', 'karim.jlassi@fixit-campus.test', '20 hours', 'Found a faulty switch port. Moved the uplink, waiting to confirm speeds.'),
    ('Keyboard keys missing', 'karim.jlassi@fixit-campus.test', '8 days', 'Replaced the keyboard.'),
    ('Software licence expired', 'sonia.mabrouk@fixit-campus.test', '5 days', 'Renewed the licence server certificate and restarted the service.'),
    ('Soldering station sparks', 'walid.hamdi@fixit-campus.test', '18 hours', 'Power cable insulation is damaged. Station tagged out of service.'),
    ('Fume hood fan stopped', 'sonia.mabrouk@fixit-campus.test', '7 days', 'Motor capacitor failed. Replaced it and tested airflow.'),
    ('Lab fridge too warm', 'sonia.mabrouk@fixit-campus.test', '22 hours', 'Door seal is torn. New seal ordered; samples moved to the other fridge.'),
    ('Coffee machine leaking', 'walid.hamdi@fixit-campus.test', '2 days', 'Tightened the inlet hose; still a slow drip from the tank.'),
    ('Wi-Fi drops near the windows', 'karim.jlassi@fixit-campus.test', '14 days', 'Added an access point on the window side.'),
    ('Locker door broken', 'walid.hamdi@fixit-campus.test', '9 days', 'Fitted new hinges.')
) AS mock(ticket_title, tech_email, age, comment)
JOIN tickets ON tickets.title = mock.ticket_title
JOIN users AS tech ON tech.email = mock.tech_email;
