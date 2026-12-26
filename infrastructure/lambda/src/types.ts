export type ArticleStatus = "draft" | "published";

export interface ArticleRecord {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  featuredImage: string;
  images: string[];
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface SiteConfigRecord {
  siteTitle: string;
  subtitle: string;
  contactPhones: string[];
  officeAddress: string;
  villageAddress: string;
  updatedAt: string;
}

export interface RateLimitRecord {
  count: number;
  windowStart: number;
  ttl: number;
}

export interface LambdaHttpEvent {
  rawPath?: string;
  requestContext?: {
    http?: {
      method?: string;
      path?: string;
      sourceIp?: string;
    };
  };
  headers?: Record<string, string | undefined>;
  cookies?: string[];
  queryStringParameters?: Record<string, string | undefined>;
  body?: string | null;
  isBase64Encoded?: boolean;
}

export interface LambdaHttpResponse {
  statusCode: number;
  headers: Record<string, string>;
  cookies?: string[];
  body: string;
}

export interface FatwaRecord {
  id: string;
  fatwaNumber: string;
  slug: string;
  category: string;
  questionTitleEn: string;
  questionTitleUr: string;
  questionTitleHi: string;
  questionEn: string;
  questionUr: string;
  questionHi: string;
  answerEn: string;
  answerUr: string;
  answerHi: string;
  arabicReferences: string;
  pdfUrl: string;
  status: ArticleStatus;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface ContactInquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface ContentStore {
  getArticleById(id: string): Promise<ArticleRecord | null>;
  getArticleBySlug(slug: string): Promise<ArticleRecord | null>;
  listArticlesByStatus(status: ArticleStatus, limit?: number): Promise<ArticleRecord[]>;
  saveArticle(article: ArticleRecord, previousSlug?: string): Promise<void>;
  deleteArticle(article: ArticleRecord): Promise<void>;
  getFatwaById?(id: string): Promise<FatwaRecord | null>;
  getFatwaBySlug?(slug: string): Promise<FatwaRecord | null>;
  listFatwasByStatus?(status: ArticleStatus, limit?: number): Promise<FatwaRecord[]>;
  saveFatwa?(fatwa: FatwaRecord, previousSlug?: string): Promise<void>;
  deleteFatwa?(fatwa: FatwaRecord): Promise<void>;
  saveInquiry?(inquiry: ContactInquiryRecord): Promise<void>;
  listInquiries?(limit?: number): Promise<ContactInquiryRecord[]>;
  getSiteConfig(): Promise<SiteConfigRecord | null>;
  saveSiteConfig(config: SiteConfigRecord): Promise<void>;
  incrementLoginAttempt(ip: string, windowSeconds: number): Promise<number>;
  resetLoginAttempts(ip: string): Promise<void>;
}

export interface SecretProvider {
  getSecrets(): Promise<{
    adminPasswordHash: string;
    sessionSecret: string;
  }>;
}

export interface UploadUrlSigner {
  createPresignedPutUrl(params: {
    key: string;
    contentType: string;
    contentLength: number;
    expiresInSeconds: number;
  }): Promise<{ uploadUrl: string; publicUrl: string }>;
}
