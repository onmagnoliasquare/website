import { bindings, defineConfig } from 'cf/config'

/**
 * Secret-like files were detected but not read or migrated: .env, .env.example. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

/**
 * Wrangler environments are selected through ctx.mode and the cf --mode flag.
 * @see https://developers.cloudflare.com/workers/wrangler/environments/
 */

export default defineConfig(ctx => {
  switch (ctx.mode) {
    case 'staging': {
      return {
        worker: {
          name: 'frontend-staging',
          compatibilityDate: '2026-08-13',
          compatibilityFlags: ['nodejs_compat'],
          workersDev: false,
          previewUrls: false,
          placement: {
            mode: 'smart',
          },
          observability: {
            enabled: true,
          },
          domains: ['staging.onmagnoliasquare.com'],
          env: {
            ENVIRONMENT: bindings.text('staging'),
            ASSETS: bindings.assets(),
          },
        },
      }
    }
    case 'production': {
      return {
        worker: {
          name: 'frontend-production',
          compatibilityDate: '2026-08-13',
          compatibilityFlags: ['nodejs_compat'],
          workersDev: false,
          previewUrls: false,
          placement: {
            mode: 'smart',
          },
          observability: {
            enabled: true,
          },
          domains: ['onmagnoliasquare.com'],
          env: {
            ENVIRONMENT: bindings.text('production'),
            ASSETS: bindings.assets(),
          },
        },
      }
    }
    default: {
      return {
        worker: {
          name: 'frontend',
          compatibilityDate: '2026-08-13',
          compatibilityFlags: ['nodejs_compat'],
          workersDev: false,
          previewUrls: false,
          placement: {
            mode: 'smart',
          },
          observability: {
            enabled: true,
          },
          env: {
            ASSETS: bindings.assets(),
          },
        },
      }
    }
  }
})
