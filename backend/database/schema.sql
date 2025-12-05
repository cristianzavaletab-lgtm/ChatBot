-- ============================================
-- WhatsApp Chatbot Database Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================== USERS TABLE ====================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone_number VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(255),
  email VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_interaction TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'::jsonb
);

CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_last_interaction ON users(last_interaction);

-- ==================== CONVERSATIONS TABLE ====================
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'closed', 'transferred')),
  context JSONB DEFAULT '{}'::jsonb,
  assigned_to VARCHAR(100), -- For human agent assignment
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_conversations_user ON conversations(user_id);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_conversations_updated ON conversations(updated_at);

-- ==================== MESSAGES TABLE ====================
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  direction VARCHAR(10) CHECK (direction IN ('incoming', 'outgoing')),
  message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'document', 'audio', 'video', 'button', 'list')),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_user ON messages(user_id);
CREATE INDEX idx_messages_created ON messages(created_at);

-- ==================== DEBTS TABLE ====================
CREATE TABLE debts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  due_date DATE,
  description TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_debts_user ON debts(user_id);
CREATE INDEX idx_debts_status ON debts(status);
CREATE INDEX idx_debts_due_date ON debts(due_date);

-- ==================== BOT CONFIG TABLE ====================
CREATE TABLE bot_config (
  id INTEGER PRIMARY KEY DEFAULT 1,
  welcome_message TEXT DEFAULT 'Hola 👋, soy el asistente virtual. ¿En qué puedo ayudarte?',
  business_hours JSONB DEFAULT '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}'::jsonb,
  auto_reply_enabled BOOLEAN DEFAULT true,
  ai_enabled BOOLEAN DEFAULT true,
  human_handoff_keywords TEXT[] DEFAULT ARRAY['agente', 'humano', 'persona', 'ayuda'],
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT single_config CHECK (id = 1)
);

-- Insert default config
INSERT INTO bot_config (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ==================== QUICK REPLIES TABLE ====================
CREATE TABLE quick_replies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trigger VARCHAR(100) UNIQUE NOT NULL,
  response TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_quick_replies_trigger ON quick_replies(trigger);

-- Insert default quick replies
INSERT INTO quick_replies (trigger, response) VALUES
  ('hola', 'Hola 👋, soy el asistente virtual. ¿En qué puedo ayudarte?'),
  ('menu', '📋 *Menú Principal*\n\n1️⃣ Consultar deuda\n2️⃣ Último recibo\n3️⃣ Soporte técnico\n4️⃣ Información general\n5️⃣ Hablar con un agente\n\nEscribe el número de la opción que deseas.'),
  ('gracias', '¡De nada! 😊 Estoy aquí para ayudarte. Si necesitas algo más, no dudes en escribirme.'),
  ('adios', '¡Hasta pronto! 👋 Que tengas un excelente día.')
ON CONFLICT (trigger) DO NOTHING;

-- ==================== SCHEDULED MESSAGES TABLE ====================
CREATE TABLE scheduled_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')),
  message_type VARCHAR(50) DEFAULT 'reminder',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  sent_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_scheduled_messages_user ON scheduled_messages(user_id);
CREATE INDEX idx_scheduled_messages_status ON scheduled_messages(status);
CREATE INDEX idx_scheduled_messages_scheduled_for ON scheduled_messages(scheduled_for);

-- ==================== ADMIN USERS TABLE ====================
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  role VARCHAR(20) DEFAULT 'admin' CHECK (role IN ('admin', 'agent', 'viewer')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

-- Insert default admin (password: admin123 - CHANGE THIS!)
-- Password hash for 'admin123' (you should hash this properly in production)
INSERT INTO admin_users (username, password_hash, email, role) VALUES
  ('admin', '$2a$10$rKZLvXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ', 'admin@example.com', 'admin')
ON CONFLICT (username) DO NOTHING;

-- ==================== TRIGGERS ====================

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_debts_updated_at BEFORE UPDATE ON debts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bot_config_updated_at BEFORE UPDATE ON bot_config
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quick_replies_updated_at BEFORE UPDATE ON quick_replies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==================== VIEWS ====================

-- Active conversations with user info
CREATE VIEW active_conversations_view AS
SELECT 
  c.id,
  c.user_id,
  c.status,
  c.context,
  c.assigned_to,
  c.started_at,
  c.updated_at,
  u.phone_number,
  u.name,
  u.email,
  (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) as message_count,
  (SELECT message_text FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
FROM conversations c
JOIN users u ON c.user_id = u.id
WHERE c.status = 'active'
ORDER BY c.updated_at DESC;

-- User debts summary
CREATE VIEW user_debts_summary AS
SELECT 
  u.id as user_id,
  u.phone_number,
  u.name,
  d.amount,
  d.due_date,
  d.status,
  CASE 
    WHEN d.due_date < CURRENT_DATE AND d.status = 'pending' THEN true
    ELSE false
  END as is_overdue
FROM users u
LEFT JOIN debts d ON u.id = d.user_id;
