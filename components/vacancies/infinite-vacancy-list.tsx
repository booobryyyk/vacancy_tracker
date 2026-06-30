"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { SerializedVacancyCardData } from "@/components/vacancies/vacancy-card-data";
import { VacancyList } from "@/components/vacancies/vacancy-list";

type VacancyListFilters = {
  status?: string;
  source?: string;
  company?: string;
  dateFrom?: string;
  dateTo?: string;
};

type VacancyPageResponse = {
  vacancies: SerializedVacancyCardData[];
  nextCursor: string | null;
};

type InfiniteVacancyListProps = {
  initialVacancies: SerializedVacancyCardData[];
  initialNextCursor: string | null;
  filters: VacancyListFilters;
  emptyTitle?: string;
  emptyMessage?: string;
};

function appendParam(params: URLSearchParams, key: string, value?: string) {
  if (value) {
    params.set(key, value);
  }
}

export function InfiniteVacancyList({
  initialVacancies,
  initialNextCursor,
  filters,
  emptyTitle,
  emptyMessage,
}: InfiniteVacancyListProps) {
  const [vacancies, setVacancies] = useState(initialVacancies);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isLoadingRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (!nextCursor || isLoadingRef.current) {
      return;
    }

    isLoadingRef.current = true;
    setIsLoading(true);
    setError(undefined);

    const params = new URLSearchParams();
    appendParam(params, "cursor", nextCursor);
    appendParam(params, "status", filters.status);
    appendParam(params, "source", filters.source);
    appendParam(params, "company", filters.company);
    appendParam(params, "dateFrom", filters.dateFrom);
    appendParam(params, "dateTo", filters.dateTo);

    try {
      const response = await fetch(`/api/vacancies?${params.toString()}`);

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(`Request failed with HTTP ${response.status}`);
      }

      const page = (await response.json()) as VacancyPageResponse;
      setVacancies((currentVacancies) => [...currentVacancies, ...page.vacancies]);
      setNextCursor(page.nextCursor);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load more vacancies");
    } finally {
      isLoadingRef.current = false;
      setIsLoading(false);
    }
  }, [
    filters.company,
    filters.dateFrom,
    filters.dateTo,
    filters.source,
    filters.status,
    nextCursor,
  ]);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !nextCursor) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "480px" },
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [loadMore, nextCursor]);

  return (
    <div className="space-y-4">
      <VacancyList vacancies={vacancies} emptyTitle={emptyTitle} emptyMessage={emptyMessage} />

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <div ref={sentinelRef} className="flex min-h-10 justify-center">
        {nextCursor ? (
          <Button type="button" variant="outline" onClick={loadMore} disabled={isLoading}>
            {isLoading ? "Loading..." : "Load more"}
          </Button>
        ) : vacancies.length > 0 ? (
          <p className="text-sm text-muted-foreground">All matching vacancies loaded.</p>
        ) : null}
      </div>
    </div>
  );
}
