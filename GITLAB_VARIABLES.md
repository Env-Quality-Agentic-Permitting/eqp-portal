# GitLab CI/CD Variables

Configure in Settings → CI/CD → Variables before running the pipeline.

| Variable | Required | Masked | Description |
|---|---|---|---|
| PUBLIC_SUPABASE_URL | Yes | Yes | Supabase URL — baked into client bundle at build time |
| PUBLIC_SUPABASE_ANON_KEY | Yes | Yes | Supabase anon key — baked into client bundle at build time |
| EQP_API_URL | Yes | Yes | eqp-api URL — baked into server bundle at build time |
| EQP_ENV | No | No | Defaults to production |
| EQP_SERVICE_NAME | No | No | Defaults to eqp-portal |

**Note:** PUBLIC_ variables and EQP_API_URL are baked into the SvelteKit build at compile time via `$env/static/public` and `$env/static/private`. The build artifact is environment-specific.
