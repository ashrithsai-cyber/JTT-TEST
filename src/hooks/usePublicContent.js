import { useEffect, useState } from "react";
import { fetchPublicContent } from "../services/publicContent.js";

export function usePublicContent() {
  const [content, setContent] = useState({
    configured: false,
    settings: null,
    courses: [],
    loading: true,
    error: "",
  });

  useEffect(() => {
    let active = true;
    fetchPublicContent()
      .then((result) => {
        if (active) setContent({ ...result, loading: false, error: "" });
      })
      .catch((error) => {
        if (active) {
          setContent((current) => ({
            ...current,
            loading: false,
            error: error.message || "Public website content could not be loaded.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return content;
}
