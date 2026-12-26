const configured = Number(process.env.CODE_RETRY_MAX_RETRIES || 6)
export const MAX_RETRIES = Number.isSafeInteger(configured) && configured >= 0 ? configured : 6
