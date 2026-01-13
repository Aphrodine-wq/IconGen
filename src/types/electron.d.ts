export interface IpcMessage {
  type: string;
  payload?: any;
}

export interface ElectronAPI {
  send: (channel: string, data: IpcMessage) => void;
  on: (channel: string, func: (data: IpcMessage) => void) => () => void;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }
}
