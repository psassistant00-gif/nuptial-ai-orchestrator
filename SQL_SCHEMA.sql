-- Nuptial AI Orchestrator Database Schema
-- Execute this in your PostgreSQL database

-- Users table with role-based permissions
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'viewer',
    assigned_events TEXT[],
    permissions JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leads pipeline table
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    wedding_date DATE,
    venue VARCHAR(255),
    guest_count INTEGER,
    budget_estimate INTEGER,
    current_stage VARCHAR(100) DEFAULT 'New',
    assigned_planner VARCHAR(255),
    contact_date DATE,
    follow_up_date DATE,
    probability INTEGER DEFAULT 50,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- P&L tracking table with auto-calculated profits
CREATE TABLE pnl_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID REFERENCES leads(id),
    event_name VARCHAR(255) NOT NULL,
    revenue DECIMAL(10,2) NOT NULL DEFAULT 0,
    expenses DECIMAL(10,2) NOT NULL DEFAULT 0,
    net_profit DECIMAL(10,2) GENERATED ALWAYS AS (revenue - expenses) STORED,
    profit_margin DECIMAL(5,4) GENERATED ALWAYS AS (
        CASE WHEN revenue > 0 THEN (revenue - expenses) / revenue ELSE 0 END
    ) STORED,
    event_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert demo admin user (password: admin123)
INSERT INTO users (username, password, name, email, role) VALUES 
('admin', '$2b$10$rI8.6cJ9aKGHGGHGGHGGG.OtI8.6cJ9aKGHGGHGGHGG.OtI8.6cJ9aKG', 'Admin User', 'admin@psplweddings.com', 'admin');

-- Demo leads data
INSERT INTO leads (id, client_name, email, phone, wedding_date, venue, guest_count, budget_estimate, current_stage, assigned_planner, contact_date, follow_up_date, probability, notes) VALUES 
('49606dd1-b901-47f1-a186-780d34302d49', 'Rajesh & Priya Sharma', 'rajesh.sharma@email.com', '+91-98765-43210', '2025-02-14', 'The Grand Palace, Udaipur', 300, 25000, 'Proposal Sent', 'Meera Kapoor', '2025-01-15', '2025-01-25', 85, 'High-end destination wedding in Rajasthan. Client interested in 2-day celebration with traditional ceremonies.'),
('a8b7c6d5-e4f3-2g1h-0i9j-8k7l6m5n4o3p', 'Vikram & Ananya Gupta', 'vikram.gupta@email.com', '+91-87654-32109', '2025-03-20', 'Taj Falaknuma Palace, Hyderabad', 250, 18000, 'Call Booked', 'Rohit Malhotra', '2025-01-20', '2025-01-28', 70, 'Luxury palace wedding with royal themes. Budget-conscious but quality-focused.'),
('b9c8d7e6-f5g4-3h2i-1j0k-9l8m7n6o5p4q', 'Arjun & Kavya Reddy', 'arjun.reddy@email.com', '+91-76543-21098', '2025-04-15', 'Backwaters Resort, Kerala', 180, 15000, 'Follow-Up', 'Priya Singh', '2025-01-18', '2025-01-30', 60, 'Intimate backwater wedding with South Indian traditions. Eco-friendly preferences.'),
('c0d9e8f7-g6h5-4i3j-2k1l-0m9n8o7p6q5r', 'Sahil & Rhea Agarwal', 'sahil.agarwal@email.com', '+91-65432-10987', '2025-05-10', 'Oberoi Udaivilas, Udaipur', 400, 35000, 'New', 'Meera Kapoor', '2025-01-22', '2025-02-01', 90, 'Ultra-luxury destination wedding. Premium budget, celebrity-style event planning required.');

-- Demo P&L entries
INSERT INTO pnl_entries (id, lead_id, event_name, revenue, expenses, event_date, notes) VALUES 
('863566d1-0646-47e7-844c-b559501b6821', '49606dd1-b901-47f1-a186-780d34302d49', 'Sharma Wedding - Day 1 (Haldi & Mehendi)', 12500.00, 8750.00, '2025-02-13', 'Traditional ceremonies with marigold decorations and henna artists'),
('f7e8d9c0-b1a2-4563-8794-1f2e3d4c5b6a', '49606dd1-b901-47f1-a186-780d34302d49', 'Sharma Wedding - Day 2 (Sangeet & Wedding)', 15000.00, 10200.00, '2025-02-14', 'Main wedding ceremony with palace venue and royal themes'),
('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'a8b7c6d5-e4f3-2g1h-0i9j-8k7l6m5n4o3p', 'Gupta Wedding - Complete Package', 18000.00, 12600.00, '2025-03-20', 'Two-day palace wedding with traditional and modern elements'),
('b2c3d4e5-f6g7-8901-bcde-f23456789012', 'b9c8d7e6-f5g4-3h2i-1j0k-9l8m7n6o5p4q', 'Reddy Backwater Wedding', 15000.00, 10800.00, '2025-04-15', 'Eco-friendly Kerala backwater wedding with boat ceremonies');

-- Add indexes for performance
CREATE INDEX idx_leads_stage ON leads(current_stage);
CREATE INDEX idx_leads_planner ON leads(assigned_planner);
CREATE INDEX idx_leads_date ON leads(wedding_date);
CREATE INDEX idx_pnl_lead ON pnl_entries(lead_id);
CREATE INDEX idx_users_role ON users(role);