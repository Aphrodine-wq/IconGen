import { useEffect } from 'react';

export function useIpcListeners() {
  useEffect(() => {
    console.log('IPC Listeners mounted');
    
    // Temporarily disabled to isolate the issue
    return () => {
      console.log('IPC Listeners unmounted');
    };
  }, []);
}
