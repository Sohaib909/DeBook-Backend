-- Create test post with the UUID used in Postman
INSERT INTO posts (id, content, "authorId") 
VALUES ('660e8400-e29b-41d4-a716-446655440000', 'This is a test post for Postman!', '770e8400-e29b-41d4-a716-446655440000') 
ON CONFLICT (id) DO NOTHING;

-- Verify the post was created
SELECT id, content, "authorId", "createdAt" FROM posts WHERE id = '660e8400-e29b-41d4-a716-446655440000';

