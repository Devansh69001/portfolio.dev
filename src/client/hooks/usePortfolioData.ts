import { usePortfolioContext } from "../context/PortfolioContext.tsx";

export function usePortfolioData() {
  return usePortfolioContext();
}
