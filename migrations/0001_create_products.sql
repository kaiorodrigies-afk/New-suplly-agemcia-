CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price TEXT NOT NULL DEFAULT '',
  installments TEXT NOT NULL DEFAULT '',
  condition TEXT NOT NULL DEFAULT 'Novo',
  status TEXT NOT NULL DEFAULT 'Disponível',
  description TEXT NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]',
  updated INTEGER NOT NULL
);
