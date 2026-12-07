"use client";
import { useState, useEffect } from "react";

// Custom hook: runs an async function when the page loads (and whenever `deps` change)
// and gives back { data, loading, error, reload }.
export default function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let ignore = false; // stops an old request from overwriting a newer one
    setLoading(true);
    setError("");

    fetcher()
      .then((result) => { if (!ignore) setData(result); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });

    return () => { ignore = true; }; // cleanup when the component unmounts or deps change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadCount]);

  return { data, setData, loading, error, reload: () => setReloadCount((n) => n + 1) };
}
