import { registerAs } from '@nestjs/config';

export interface GatewayConfig {
  userServiceUrl: string;
  blogServiceUrl: string;
  commentServiceUrl: string;
  likeServiceUrl: string;
  fileServiceUrl: string;
  jwtAccessSecret: string;
}

const DEFAULT_HTTP_PREFIX = 'http://localhost:';

function getGatewayConfig(): GatewayConfig {
  const jwtAccessSecret = process.env.JWT_ACCESS_TOKEN_SECRET;

  if (!jwtAccessSecret) {
    throw new Error('JWT_ACCESS_TOKEN_SECRET must be defined in the environment');
  }

  return {
    userServiceUrl: process.env.USER_SERVICE_URL || `${DEFAULT_HTTP_PREFIX}3000`,
    blogServiceUrl: process.env.BLOG_SERVICE_URL || `${DEFAULT_HTTP_PREFIX}3001`,
    commentServiceUrl: process.env.COMMENT_SERVICE_URL || `${DEFAULT_HTTP_PREFIX}3002`,
    likeServiceUrl: process.env.LIKE_SERVICE_URL || `${DEFAULT_HTTP_PREFIX}3003`,
    fileServiceUrl: process.env.FILE_SERVICE_URL || `${DEFAULT_HTTP_PREFIX}3004`,
    jwtAccessSecret,
  };
}

export default registerAs('gateway', getGatewayConfig);
