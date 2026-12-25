-- A colour can have a CSS background for its swatch (a gradient for multicolour, iridescent and
-- two-tone colours). Null means the swatch is the flat colour_hex.
alter table variants add column if not exists swatch text;
