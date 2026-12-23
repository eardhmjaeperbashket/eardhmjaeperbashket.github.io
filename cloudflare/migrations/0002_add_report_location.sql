ALTER TABLE reports ADD COLUMN latitude REAL;
ALTER TABLE reports ADD COLUMN longitude REAL;
ALTER TABLE reports ADD COLUMN location_shared INTEGER NOT NULL DEFAULT 0
  CHECK (location_shared IN (0, 1));
