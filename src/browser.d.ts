export interface BrowserOptions { canonical?: string; allowedHosts?: string[]; allowSubdomains?: boolean; redirectCopies?: boolean; preventSave?: boolean; message?: string; background?: string; color?: string; duration?: number; font?: string; }
export function installProtection(options?: BrowserOptions): () => void;
