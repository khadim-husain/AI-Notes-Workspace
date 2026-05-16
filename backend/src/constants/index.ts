export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;

export const MESSAGES = {
  // Auth
  SIGNUP_SUCCESS: 'Account created successfully. Please verify your email.',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logged out successfully',
  TOKEN_REFRESHED: 'Token refreshed successfully',
  EMAIL_VERIFIED: 'Email verified successfully',
  PASSWORD_RESET_EMAIL: 'Password reset email sent successfully',
  PASSWORD_RESET_SUCCESS: 'Password reset successfully',
  INVALID_CREDENTIALS: 'Invalid email or password',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'You do not have permission to perform this action',
  TOKEN_EXPIRED: 'Session expired. Please login again',
  EMAIL_ALREADY_EXISTS: 'An account with this email already exists',
  USERNAME_TAKEN: 'This username is already taken',
  INVALID_TOKEN: 'Invalid or expired token',
  EMAIL_NOT_VERIFIED: 'Please verify your email before logging in',
  // Notes
  NOTE_CREATED: 'Note created successfully',
  NOTE_UPDATED: 'Note updated successfully',
  NOTE_DELETED: 'Note deleted successfully',
  NOTE_ARCHIVED: 'Note archived successfully',
  NOTE_RESTORED: 'Note restored successfully',
  NOTE_FAVORITED: 'Note added to favorites',
  NOTE_UNFAVORITED: 'Note removed from favorites',
  NOTE_PINNED: 'Note pinned successfully',
  NOTE_UNPINNED: 'Note unpinned successfully',
  NOTE_DUPLICATED: 'Note duplicated successfully',
  NOTE_NOT_FOUND: 'Note not found',
  NOTES_FETCHED: 'Notes fetched successfully',
  NOTE_FETCHED: 'Note fetched successfully',
  TAGS_FETCHED: 'Tags fetched successfully',
  // Share
  NOTE_SHARED: 'Note shared successfully',
  SHARE_LINK_CREATED: 'Share link created successfully',
  SHARE_LINK_REVOKED: 'Share link revoked successfully',
  PUBLIC_NOTE_FETCHED: 'Public note fetched successfully',
  SHARE_LINK_EXPIRED: 'This share link has expired',
  SHARE_LINK_NOT_FOUND: 'Share link not found or is inactive',
  // AI
  AI_PROCESSING: 'AI is processing your request',
  AI_SUCCESS: 'AI response generated successfully',
  AI_FAILED: 'AI processing failed. Please try again',
  // User
  PROFILE_FETCHED: 'Profile fetched successfully',
  PROFILE_UPDATED: 'Profile updated successfully',
  AVATAR_UPDATED: 'Avatar updated successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  USER_NOT_FOUND: 'User not found',
  // General
  VALIDATION_ERROR: 'Validation failed',
  INTERNAL_ERROR: 'An unexpected error occurred',
  NOT_FOUND: 'Resource not found',
  FETCH_SUCCESS: 'Data fetched successfully',
} as const;

export const CACHE_KEYS = {
  USER: (id: string) => `user:${id}`,
  USER_NOTES: (userId: string) => `user:${userId}:notes`,
  ANALYTICS: (userId: string) => `analytics:${userId}`,
  PUBLIC_NOTE: (token: string) => `public_note:${token}`,
  AI_RESPONSE: (hash: string) => `ai:${hash}`,
  RATE_LIMIT: (ip: string) => `rate_limit:${ip}`,
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const JWT = {
  ACCESS_TYPE: 'access' as const,
  REFRESH_TYPE: 'refresh' as const,
  VERIFY_TYPE: 'verify' as const,
  RESET_TYPE: 'reset' as const,
};

export const UPLOAD = {
  AVATARS_FOLDER: 'avatars',
  COVERS_FOLDER: 'covers',
  ATTACHMENTS_FOLDER: 'attachments',
  MAX_IMAGE_SIZE: 5 * 1024 * 1024,  // 5MB
  MAX_FILE_SIZE: 10 * 1024 * 1024,  // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_FILE_TYPES: [
    'image/jpeg', 'image/png', 'image/webp',
    'application/pdf', 'text/plain',
  ],
} as const;
