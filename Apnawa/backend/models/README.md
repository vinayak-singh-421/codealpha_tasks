# Data access layer

`query.js` centralizes parameterized `mysql2` execution. Controllers call this module rather than opening independent database connections. Add feature-specific model modules here as the application grows.
