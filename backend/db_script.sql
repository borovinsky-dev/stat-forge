CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE steamplayers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    steam_id VARCHAR(17) NOT NULL UNIQUE,
    personaname VARCHAR(255) NOT NULL,
    profileurl VARCHAR(500),
    avatar VARCHAR(500),
    avatarmedium VARCHAR(500),
    avatarfull VARCHAR(500),
    communityvisibilitystate SMALLINT,
    profilestate SMALLINT,
    lastlogoff BIGINT,
    loccountrycode VARCHAR(2),
    last_fetched_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    steam_id VARCHAR(17) NOT NULL UNIQUE REFERENCES steamplayers(steam_id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    email_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE userplayers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    player_id UUID NOT NULL REFERENCES players(id),
    is_tracked BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_users_players UNIQUE (user_id, player_id)
);

CREATE TABLE usersessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL,
    last_used_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    user_agent VARCHAR(512)
);

CREATE TABLE games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    steam_app_id INTEGER NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    img_icon_url VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE playergames (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID NOT NULL REFERENCES players(id),
    game_id UUID NOT NULL REFERENCES games(id),
    playtime_forever BIGINT,
    playtime_2weeks INTEGER,
    playtime_windows_forever BIGINT,
    rtime_last_played BIGINT,
    last_fetched_at TIMESTAMPTZ,
    CONSTRAINT uq_players_games UNIQUE (player_id, game_id)
);

CREATE TABLE playergamesnapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_game_id UUID NOT NULL REFERENCES playergames(id),
    playtime_forever BIGINT NOT NULL,
    playtime_2weeks INTEGER,
    playtime_windows_forever BIGINT,
    rtime_last_played BIGINT,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_player_game_snapshot UNIQUE (player_game_id, captured_at)
);

CREATE INDEX ix_usersessions_user_id ON usersessions(user_id);
CREATE INDEX ix_usersessions_expires_at ON usersessions(expires_at);
CREATE INDEX ix_playergamesnapshots_player_game_id
    ON playergamesnapshots(player_game_id);