export const AUTH_SECRET_PLACEHOLDER = 'ambigram-generator-dev-secret-change-in-production';

// 同构环境变量读取：
// - 客户端可见变量使用 VITE_ 前缀，并从 import.meta.env 读取。
// - 服务端密钥从 process.env 读取；浏览器环境下会解析为空字符串，不会进入客户端 bundle。
const metaEnv: Record<string, string | undefined> =
  (import.meta as any).env ?? {};
const procEnv: Record<string, string | undefined> =
  typeof process !== 'undefined' && process.env ? process.env : {};

const publicEnv = (key: string) => metaEnv[key] ?? procEnv[key];

export const envConfigs: Record<string, string> = {
  // 应用公开配置
  app_url: publicEnv('VITE_APP_URL') ?? 'http://localhost:3000',
  app_name: publicEnv('VITE_APP_NAME') ?? 'Ambigram Generator',
  app_description: publicEnv('VITE_APP_DESCRIPTION') ?? 'Create 180-degree rotational and mirror ambigram word art for tattoos, logos, gifts, and typographic sketches. Customize fonts, colors, spacing, stroke, and export PNG.',
  app_logo: publicEnv('VITE_APP_LOGO') ?? '/logo.png',
  plausible_domain: publicEnv('VITE_PLAUSIBLE_DOMAIN') ?? '',
  plausible_src: publicEnv('VITE_PLAUSIBLE_SRC') ?? 'https://ev.adlude.com/js/script.js',
  analytics_disabled: publicEnv('VITE_DISABLE_ANALYTICS') ?? publicEnv('VITE_LHCI') ?? '',

  // 数据库
  database_url: procEnv.DATABASE_URL ?? '',
  database_auth_token: procEnv.DATABASE_AUTH_TOKEN ?? '',
  database_provider: procEnv.DATABASE_PROVIDER ?? 'sqlite',
  db_schema: procEnv.DB_SCHEMA ?? 'public',
  db_singleton_enabled: procEnv.DB_SINGLETON_ENABLED ?? 'false',
  db_max_connections: procEnv.DB_MAX_CONNECTIONS ?? '1',

  // 认证
  auth_url: procEnv.AUTH_URL ?? publicEnv('VITE_APP_URL') ?? '',
  auth_secret: procEnv.AUTH_SECRET ?? '',

  // 支付 - Stripe
  stripe_secret_key: procEnv.STRIPE_SECRET_KEY ?? '',
  stripe_publishable_key: procEnv.STRIPE_PUBLISHABLE_KEY ?? '',
  stripe_signing_secret: procEnv.STRIPE_SIGNING_SECRET ?? '',

  // 支付 - PayPal
  paypal_client_id: procEnv.PAYPAL_CLIENT_ID ?? '',
  paypal_client_secret: procEnv.PAYPAL_CLIENT_SECRET ?? '',
  paypal_webhook_id: procEnv.PAYPAL_WEBHOOK_ID ?? '',
  paypal_environment: procEnv.PAYPAL_ENVIRONMENT ?? 'production',

  // 支付 - Alipay
  alipay_app_id: procEnv.ALIPAY_APP_ID ?? '',
  alipay_private_key: procEnv.ALIPAY_PRIVATE_KEY ?? '',
  alipay_public_key: procEnv.ALIPAY_PUBLIC_KEY ?? '',
  alipay_notify_url: procEnv.ALIPAY_NOTIFY_URL ?? '',

  // 支付 - 微信支付
  wechat_app_id: procEnv.WECHAT_APP_ID ?? '',
  wechat_mch_id: procEnv.WECHAT_MCH_ID ?? '',
  wechat_api_v3_key: procEnv.WECHAT_API_V3_KEY ?? '',
  wechat_private_key: procEnv.WECHAT_PRIVATE_KEY ?? '',
  wechat_serial_no: procEnv.WECHAT_SERIAL_NO ?? '',
  wechat_notify_url: procEnv.WECHAT_NOTIFY_URL ?? '',
  wechat_platform_cert: procEnv.WECHAT_PLATFORM_CERT ?? '',

  // 邮件 - Resend
  resend_api_key: procEnv.RESEND_API_KEY ?? '',
  resend_sender_email: procEnv.RESEND_SENDER_EMAIL ?? procEnv.RESEND_EMAIL_FROM ?? '',

  // 存储 - S3/R2
  storage_endpoint: procEnv.STORAGE_ENDPOINT ?? '',
  storage_region: procEnv.STORAGE_REGION ?? 'auto',
  storage_access_key: procEnv.STORAGE_ACCESS_KEY ?? '',
  storage_secret_key: procEnv.STORAGE_SECRET_KEY ?? '',
  storage_bucket: procEnv.STORAGE_BUCKET ?? '',
  storage_public_domain: procEnv.STORAGE_PUBLIC_DOMAIN ?? '',
  inline_image_max_kb: procEnv.INLINE_IMAGE_MAX_KB ?? '2048',

  // AI
  // OpenAI / Anthropic 只从管理后台配置读取，避免误用本机环境里的通用密钥。
  replicate_api_token: procEnv.REPLICATE_API_TOKEN ?? '',

  // 语言公开配置
  locale: publicEnv('VITE_DEFAULT_LOCALE') ?? 'en',
};
