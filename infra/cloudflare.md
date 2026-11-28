# Infraestructura Cloudflare de daedoryx.com (fuente de verdad)

Cualquier cambio en esta tabla se hace por PR **y** en Cloudflare, en ese orden. Si hay diferencias con la zona, manda este fichero.

## Pages
- Proyecto: `daedoryx-web` (Direct Upload), rama de producción `main`, URL `daedoryx-web.pages.dev`.
- Despliegue: GitHub Actions (`.github/workflows/deploy.yml`) en cada push a `main`. Token CI solo con `Pages Write`, en Vault `secret/holos/apps/daedoryx-web/cloudflare` y en los secretos del repo.
- Binding KV `WAITLIST` → namespace `daedoryx-waitlist` (`f09582ca0d0d445189559249ed4e01e5`), en producción y preview.
- Dominios personalizados: `daedoryx.com`, `www.daedoryx.com`.

## DNS (zona daedoryx.com)
| Tipo | Nombre | Contenido | Proxy | Motivo |
|---|---|---|---|---|
| CNAME | `@` | `daedoryx-web.pages.dev` | sí | Web |
| CNAME | `www` | `daedoryx-web.pages.dev` | sí | Web |
| TXT | `@` | `MS=ms60269432` | — | Verificación del dominio en Microsoft Entra / M365 |
| MX | `@` | `daedoryx-com.mail.protection.outlook.com` (0) | — | Exchange Online (migrado) |
| TXT | `@` | `v=spf1 include:spf.protection.outlook.com -all` | — | SPF Exchange Online |
| CNAME | `autodiscover` | `autodiscover.outlook.com` | no | Autodiscover (sin proxy) |
| CNAME | `selector1._domainkey` | `selector1-daedoryx-com._domainkey.hackerdreams.d-v1.dkim.mail.microsoft` | no | DKIM (sin proxy) |
| CNAME | `selector2._domainkey` | `selector2-daedoryx-com._domainkey.hackerdreams.d-v1.dkim.mail.microsoft` | no | DKIM (sin proxy) |
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; adkim=s; aspf=s; pct=100` | — | DMARC |

Retirados: registros de correo de IONOS (`MX mx00/mx01.ionos.es`, SPF IONOS, CNAME `autodiscover`/`_dmarc`/`_domainconnect` IONOS) y `A 217.160.0.49` / `AAAA 2001:8d8:100f:f000::200` (página de aparcamiento de IONOS; daban error 525).

## Correo (Exchange Online)
Buzón compartido `contacto@daedoryx.com` con alias `contact@` y `hello@`. Usar `contacto@daedoryx.com` (ES) / `contact@daedoryx.com` (EN) en páginas públicas.
