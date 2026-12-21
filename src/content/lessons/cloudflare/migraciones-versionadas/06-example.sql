-- migrations/0002_anadir_estado_a_pedidos.sql
ALTER TABLE pedidos ADD COLUMN estado TEXT NOT NULL DEFAULT 'pendiente';
CREATE INDEX idx_pedidos_estado ON pedidos(estado);
