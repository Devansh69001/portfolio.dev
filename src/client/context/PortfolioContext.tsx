import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_PLACEHOLDER_PORTFOLIO, mediaUrl } from "@shared/placeholders";
import type { PublicPortfolioPayload } from "@shared/types";
import { portfolioService, subscribePortfolioSync } from "../lib/appLayer.ts";

interface PortfolioContextValue {
  data: PublicPortfolioPayload;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  data: DEFAULT_PLACEHOLDER_PORTFOLIO,
  loading: false,
  error: null,
  reload: async () => {},
});

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicPortfolioPayload>(DEFAULT_PLACEHOLDER_PORTFOLIO);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      const payload = await portfolioService.getPortfolio();
      setData(payload);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load portfolio");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
    const unsubscribe = subscribePortfolioSync(() => {
      void reload();
    });
    return unsubscribe;
  }, [reload]);

  useEffect(() => {
    // Nothing loaded yet: keep the title and description from index.html.
    if (data === DEFAULT_PLACEHOLDER_PORTFOLIO) return;
    // PortfolioPage owns document.title, because it depends on the open project.
    document.documentElement.setAttribute("data-theme", data.settings.themePreset || "warm-ivory");

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", data.settings.siteDescription || "");
    }

    const faviconHref = mediaUrl(data.settings.faviconKey);
    if (faviconHref) {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = faviconHref;
    }
  }, [data.settings]);

  return (
    <PortfolioContext.Provider value={{ data, loading, error, reload }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolioContext() {
  return useContext(PortfolioContext);
}
