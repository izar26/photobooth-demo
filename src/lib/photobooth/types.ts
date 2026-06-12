export type TemplateAsset = {
  id: string;
  name: string;
  fileName: string;
  url: string;
};

export type StaticAsset = {
  id: string;
  name: string;
  url: string;
  width?: number;
  height?: number;
};

export type PhotoSession = {
  id: string;
  date: string;
  sessionId: string;
  items: Array<StaticAsset & { kind: "gif" | "image" }>;
};

export type BoothAssets = {
  templates: TemplateAsset[];
  wallpapers: StaticAsset[];
  logo: StaticAsset | null;
  sessions: PhotoSession[];
};

export type CapturedPhoto = {
  id: string;
  dataUrl: string;
  createdAt: number;
};

export type PhotoSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
};
