import { useCallback, useEffect, useRef, useState } from 'react';

export function useAsyncData(loader, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const requestRef = useRef(0);
  const mountedRef = useRef(true);

  const execute = useCallback(async () => {
    const requestId = ++requestRef.current;
    setLoading(true);
    setError(null);
    try {
      const result = await loaderRef.current();
      if (!mountedRef.current || requestId !== requestRef.current) return undefined;
      setData(result);
      setLoading(false);
      return result;
    } catch (err) {
      if (!mountedRef.current || requestId !== requestRef.current) return undefined;
      setError(err);
      setLoading(false);
      return undefined;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    execute();
    return () => {
      mountedRef.current = false;
      requestRef.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute, ...deps]);

  return { data, loading, error, retry: execute };
}
