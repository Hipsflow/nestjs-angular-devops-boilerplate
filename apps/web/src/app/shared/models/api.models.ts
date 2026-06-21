export interface ApiHealth {
  status: string;
  timestamp: string;
}

export interface ApiVersion {
  version: string;
  environment: string;
}

export interface Example {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExampleInput {
  title: string;
  description: string;
}
