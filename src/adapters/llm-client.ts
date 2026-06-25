export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMClient {
  chat(params: {
    model: string;
    messages: ChatMessage[];
    temperature?: number;
    purpose: string;
  }): Promise<string>;
}
