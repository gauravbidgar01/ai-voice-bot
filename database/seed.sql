-- Insert a default user for testing
INSERT INTO users (id, name, email, password_hash, preferred_language)
VALUES (1, 'Test User', 'test@example.com', 'dummyhash', 'auto')
ON CONFLICT (email) DO NOTHING;
