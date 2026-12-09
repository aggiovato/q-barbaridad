-- The till's version: every sync that changes the till raises it in the same batch, and a batch
-- that read an older version aborts and starts again, so two never fold the till at once.
INSERT INTO `counters` (`name`, `value`) VALUES ('till', 0);
