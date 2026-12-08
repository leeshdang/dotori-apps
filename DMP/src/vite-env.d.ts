/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface Window {
  electronAPI?: {
    isElectron: boolean;
    minimizeToTray: () => void;
    closeToTray: () => void;
    quitApp: () => void;
    updateTrackInfo: (info: { title: string; playing: boolean }) => void;
    openAudioFiles: () => Promise<string[]>;
    openAudioFolder: () => Promise<string[]>;
    onTrayAction: (callback: (action: string) => void) => () => void;
  };
}
