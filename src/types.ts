export type Category = 'all' | 'fashion' | 'luxury' | 'cars';
export type Topic = Exclude<Category, 'all'>;

export interface Article {
  id: string;
  title: string;
  summary: string;
  url: string;
  image?: string;
  publishedAt: string;
  topic: Topic;
}

export interface GuardianResponse {
  response: {
    pages: number;
    results: {
      id: string;
      webTitle: string;
      webUrl: string;
      webPublicationDate: string;
      fields?: { thumbnail?: string; trailText?: string };
    }[];
  };
}
