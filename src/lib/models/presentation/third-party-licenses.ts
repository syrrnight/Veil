export interface ThirdPartyDocument {
  readonly id: string;
  readonly titleKey: string;
  readonly actionKey: string;
  readonly format: 'text' | 'markdown';
  readonly content: string;
}

export interface ThirdPartyComponent {
  readonly id: string;
  readonly nameKey: string;
  readonly version: string;
  readonly author: string;
  readonly licenseKey: string;
  readonly descriptionKey: string;
  readonly projectUrl: string;
  readonly documents: readonly ThirdPartyDocument[];
}

// Canonical documents are bundled only with the lazy license dialog. Component
// metadata keeps ownership and project links independent of the viewer layout.
export const THIRD_PARTY_COMPONENTS: readonly ThirdPartyComponent[] = [];
