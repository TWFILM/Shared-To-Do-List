CREATE TABLE collections (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    type VARCHAR(64) NOT NULL DEFAULT 'PERSONAL',
    metadata JSONB DEFAULT '{}',
    created_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE groups (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    type VARCHAR(64) NOT NULL DEFAULT 'PERSONAL',
    metadata JSONB DEFAULT '{}',
    collection_id BIGINT NOT NULL,
    created_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CREATE TABLE projects (
--     id SERIAL PRIMARY KEY,
--     name VARCHAR(500) NOT NULL,
--     status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'completed', 'archived')),
--     description TEXT NOT NULL,
--     due_date TIMESTAMP,
--     complete_date TIMESTAMP,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- CREATE TABLE tasks (
--     id SERIAL PRIMARY KEY,
--     name VARCHAR(500) NOT NULL,
--     status VARCHAR(20) NOT NULL CHECK (status IN ('todo', 'in_peogress', 'done')),
--     description TEXT NOT NULL,
--     due_date TIMESTAMP,
--     complete_date TIMESTAMP,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );



-- Ensure updated_at is automatically updated on row modification
-- CREATE OR REPLACE FUNCTION update_timestamp_column()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     NEW.updated_at = CURRENT_TIMESTAMP;
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- CREATE TRIGGER trigger_set_timestamp
-- BEFORE UPDATE ON projects
-- FOR EACH ROW
-- EXECUTE FUNCTION update_timestamp_column();

ALTER TABLE groups ADD CONSTRAINT fk_groups_collection FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE;
