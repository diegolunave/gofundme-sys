
-- Migracion 002: modelo inicial de crowdfunding.
-- H10.2 - No modificar migraciones anteriores.

-- 1. Usuarios
CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL
    CHECK (char_length(btrim(full_name)) BETWEEN 1 AND 120),
  email VARCHAR(255) NOT NULL UNIQUE
    CHECK (email = lower(btrim(email)) AND length(btrim(email)) > 0),
  password_hash TEXT NOT NULL
    CHECK (length(btrim(password_hash)) > 0),
  role VARCHAR(20) NOT NULL DEFAULT 'user'
    CHECK (role IN ('user', 'admin')),
  status VARCHAR(20) NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Campañas
CREATE TABLE campaigns (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  creator_id BIGINT NOT NULL
    REFERENCES users(id),
  title VARCHAR(160) NOT NULL
    CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  description TEXT NOT NULL
    CHECK (length(btrim(description)) > 0),
  goal_amount NUMERIC(12,2) NOT NULL
    CHECK (goal_amount > 0),
  currency_code CHAR(3) NOT NULL
    CHECK (currency_code ~ '^[A-Z]{3}$'),
  status VARCHAR(24) NOT NULL DEFAULT 'draft'
    CHECK (status IN (
      'draft',
      'pending_review',
      'published',
      'paused',
      'completed',
      'rejected'
    )),
  cover_image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at TIMESTAMPTZ
);

-- 3. Donaciones
CREATE TABLE donations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  campaign_id BIGINT NOT NULL
    REFERENCES campaigns(id),
  donor_user_id BIGINT
    REFERENCES users(id) ON DELETE SET NULL,
  donor_name VARCHAR(120),
  donor_email VARCHAR(255),
  amount NUMERIC(12,2) NOT NULL
    CHECK (amount > 0),
  currency_code CHAR(3) NOT NULL
    CHECK (currency_code ~ '^[A-Z]{3}$'),
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'failed', 'test')),
  payment_reference VARCHAR(255),
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Categorias
CREATE TABLE categories (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE
    CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
  slug VARCHAR(100) NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Tabla intermedia: relacion M:N
CREATE TABLE campaign_categories (
  campaign_id BIGINT NOT NULL
    REFERENCES campaigns(id) ON DELETE CASCADE,
  category_id BIGINT NOT NULL
    REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (campaign_id, category_id)
);

-- Indices para consultas frecuentes y claves foraneas.
CREATE INDEX idx_campaigns_creator_id
  ON campaigns(creator_id);

CREATE INDEX idx_campaigns_status_created
  ON campaigns(status, created_at);

CREATE INDEX idx_donations_campaign_status
  ON donations(campaign_id, status);

CREATE INDEX idx_donations_donor_user
  ON donations(donor_user_id);

CREATE INDEX idx_campaign_categories_category
  ON campaign_categories(category_id);
