CREATE TABLE IF NOT EXISTS records (
  id          TEXT PRIMARY KEY,
  "order"     INTEGER NOT NULL,
  description TEXT NOT NULL,
  dialog      TEXT NOT NULL,
  deleted     BOOLEAN NOT NULL DEFAULT FALSE
);
INSERT INTO records (id, "order", description, dialog, deleted) VALUES
  ('aoghio48',  1, 'some stuff', 'dialog here', FALSE),
  ('dowiagho',  2, 'some stuff', 'dialog here', FALSE),
  ('oaghoihsr', 1, 'some stuff', 'dialog here', FALSE)
ON CONFLICT (id) DO NOTHING;