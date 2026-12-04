import { useCallback, useEffect, useState } from 'react';

export function useToast(duration = 3800) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const hideToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(hideToast, duration);
    return () => clearTimeout(timer);
  }, [toast, duration, hideToast]);

  return { toast, showToast, hideToast };
}
