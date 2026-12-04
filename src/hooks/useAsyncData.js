import { useCallback, useEffect, useState } from 'react';

export function useAsyncData(fetcher, onError, refreshKey) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  const reload = useCallback(() => {
    setReloadCount((value) => value + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const run = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await fetcher({ signal: controller.signal });

        if (active) {
          setData(result);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError);
          onError?.(requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetcher, onError, reloadCount, refreshKey]);

  return { data: data ?? [], loading, error, reload };
}
